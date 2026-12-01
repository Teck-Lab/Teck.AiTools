# syntax=docker/dockerfile:1.7
FROM teck-base AS chromium
USER root
COPY --from=teck-browser /opt/paseo-browser/ /opt/paseo-browser/
RUN ln -sf "$(node -p 'require("/opt/paseo-browser/lib/node_modules/playwright-core").chromium.executablePath()')" /usr/local/bin/chromium
USER agent
RUN chromium --version
ENTRYPOINT ["tini", "--", "chromium"]
CMD ["--headless=new", "--no-sandbox", "--no-first-run", "--remote-debugging-port=9222", "--user-data-dir=/tmp/multica-chromium", "about:blank"]

FROM docker.io/library/docker:29.10.1-cli AS docker-cli
FROM teck-base AS worker
USER root
COPY --from=teck-omp / /
COPY --from=teck-devtools / /
COPY --from=teck-kubernetes /usr/local/bin/ /usr/local/bin/
COPY --from=teck-multica / /
COPY --from=teck-browser /usr/local/bin/agent-browser /usr/local/lib/teck-multica/agent-browser
COPY --from=teck-browser /opt/paseo-browser/browsers/ /opt/paseo-browser/browsers/
COPY --from=docker-cli /usr/local/bin/docker /usr/local/bin/docker
COPY --from=docker-cli /usr/local/libexec/docker/cli-plugins/ /usr/local/libexec/docker/cli-plugins/
COPY worker.sh /usr/local/lib/teck-multica/worker.sh
COPY --chmod=0755 agent-browser.sh /usr/local/bin/agent-browser
RUN groupadd --gid 2375 teck-docker \
    && usermod --append --groups teck-docker agent \
    && chown -R agent:agent /home/agent

ENV DOCKER_HOST=unix:///run/multica-docker/docker.sock \
    AGENT_BROWSER_CDP=9222 \
    AGENT_BROWSER_PIN_TAB=1 \
    TECK_KIND_MODE=host

USER agent
RUN set -eux; \
    umask 077; \
    mkdir -p ~/.multica ~/multica_workspaces ~/.omp/agent/sessions \
        ~/.omp/run ~/.bun/install/cache ~/.claude/skills ~/.config/rtk ~/.local/share/agent-office; \
    cp -R /usr/local/share/teck-multica/agents /usr/local/share/teck-multica/extensions \
        /usr/local/share/teck-multica/skills /usr/local/share/teck-multica/WATCHDOG.* ~/.omp/agent/; \
    cp /usr/local/share/teck-multica/models.yml ~/.omp/agent/models.yml; \
    cp /usr/local/share/teck-multica/config.yml ~/.omp/agent/config.yml; \
    printf '\nbrowser:\n  cdpUrl: http://127.0.0.1:9222\n' >> ~/.omp/agent/config.yml; \
    cp /usr/local/share/teck-multica/rtk-config.toml ~/.config/rtk/config.toml; \
    cp -R /usr/local/share/teck-multica/agent-office/omp ~/.local/share/agent-office/; \
    cp -R ~/.omp/agent/skills/ui-sdk ~/.omp/agent/skills/ui-ux-pro-max ~/.omp/agent/skills/unslop ~/.omp/agent/skills/diagram-design ~/.omp/agent/skills/multica-openspec ~/.claude/skills/; \
    /bin/sh /usr/local/lib/teck-multica/install-openspec.sh; \
    claude plugin marketplace add /opt/teck-claude-marketplace; \
    claude plugin install teck-code-tools@teck-sandbox --scope user; \
    rtk init --agent omp --global --no-patch; \
    multica version; omp --version; agent-browser --version; docker compose version; docker buildx version

USER root
WORKDIR /home/agent
ENTRYPOINT ["tini", "-g", "--", "/bin/sh", "/usr/local/lib/teck-multica/worker.sh"]
CMD []
