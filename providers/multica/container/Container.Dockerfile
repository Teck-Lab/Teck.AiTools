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
FROM docker.io/library/caddy:2.11.9-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0 AS preview-caddy
FROM teck-base AS worker
USER root
COPY --from=teck-omp / /
COPY --from=teck-devtools / /
COPY --from=teck-kubernetes /usr/local/bin/ /usr/local/bin/
COPY --from=teck-multica / /
COPY --from=teck-browser /usr/local/bin/agent-browser /usr/local/lib/teck-multica/agent-browser
COPY --from=teck-browser /opt/paseo-browser/browsers/ /opt/paseo-browser/browsers/
# Install a plain binary. Preview listeners need no file capabilities.
RUN --mount=type=bind,from=preview-caddy,source=/usr/bin/caddy,target=/tmp/caddy \
    install -m 0755 /tmp/caddy /usr/local/bin/caddy
COPY --from=docker-cli /usr/local/bin/docker /usr/local/bin/docker
COPY --from=docker-cli /usr/local/libexec/docker/cli-plugins/ /usr/local/libexec/docker/cli-plugins/
COPY worker-init.sh worker.sh /usr/local/lib/teck-multica/
COPY --chmod=0555 worker-resources.sh /usr/local/lib/teck-multica/
COPY configure-omp.mjs /usr/local/lib/teck-multica/configure-omp.mjs
COPY --chmod=0755 agent-browser.sh /usr/local/bin/agent-browser
# Create the destination before a downstream COPY --chmod=0444 adds the
# Steel recipe. An implicit parent can inherit the file mode and block agent.
RUN install -d -o root -g root -m 0755 /etc/teck
# OMP advertises ovnfs when it is on PATH, even with a different isolation backend.
RUN rm /usr/local/bin/ovnfs \
    && groupadd --gid 2375 teck-docker \
    && usermod --append --groups teck-docker agent \
    && chown -R agent:agent /home/agent /opt/teck-aspire

ENV DOCKER_HOST=unix:///run/multica-docker/docker.sock \
    AGENT_BROWSER_CDP=9222 \
    AGENT_BROWSER_PIN_TAB=1 \
    TECK_KIND_MODE=host

USER agent
RUN set -eux; \
    test -x /etc/teck; \
    test ! -w /etc/teck; \
    umask 077; \
    install -d -m 700 ~/.cache; \
    mkdir -p ~/.multica ~/multica_workspaces ~/.omp/agent/sessions \
        ~/.omp/run ~/.bun/install/cache ~/.claude/skills ~/.config/rtk ~/.local/share/agent-office; \
    cp -R /usr/local/share/teck-multica/agents /usr/local/share/teck-multica/extensions \
        /usr/local/share/teck-multica/skills /usr/local/share/teck-multica/WATCHDOG.* ~/.omp/agent/; \
    node /usr/local/lib/teck-multica/configure-omp.mjs; \
    cp /usr/local/share/teck-multica/rtk-config.toml ~/.config/rtk/config.toml; \
    cp -R /usr/local/share/teck-multica/agent-office/omp ~/.local/share/agent-office/; \
    /bin/sh /usr/local/lib/teck-multica/install-claude-skills.sh; \
    /bin/sh /usr/local/lib/teck-multica/install-openspec.sh; \
    claude plugin marketplace add /opt/teck-claude-marketplace; \
    claude plugin install teck-code-tools@teck-sandbox --scope user; \
    rtk init --agent omp --global --no-patch; \
    caddy version | grep -q '^v2\.11\.9 '; \
    multica version; gitleaks version; actionlint -version; CHECKPOINT_DISABLE=1 terraform version; \
    omp --version; agent-browser --version; docker compose version; docker buildx version

RUN --network=none timeout -k 5s 180s /bin/sh /usr/local/lib/teck-multica/verify-tools.sh
RUN command -v flock && test -x /usr/local/lib/teck-multica/build-tools/dotnet && test -x /usr/share/dotnet/dotnet

USER root
WORKDIR /home/agent
ENTRYPOINT ["/bin/sh", "/usr/local/lib/teck-multica/worker-init.sh"]
CMD ["/bin/sh", "/usr/local/lib/teck-multica/worker.sh"]
