<!-- LOK-DEPLOYMENT-APPROVAL:START -->
## Deployment approval - read on every visit

Eric's current rule (2026-11-29), for every AI: build and test, then ask for confirmation before deploying the finished batch. Read [DEPLOYMENT_POLICY.md](DEPLOYMENT_POLICY.md) before work and again before publishing. No production/preview deployments, promotions, release tags or publishing workflows without fresh, explicit approval for this batch. Earlier permission does not carry forward. "Continue", "push" and "merge" do not mean "deploy". Coordinate updates as a group; keep automatic deployments off. This rule supersedes older shipping instructions. This policy-only rollout authorizes GitHub notes/guards, not an app deployment.
<!-- LOK-DEPLOYMENT-APPROVAL:END -->


## Mandatory GSix Arcade functionality — Lok Updater
Every GSix.online/Lok ecosystem app, including Classic variants, prototypes and toolkits, must provide **Lok Updater** inside the app and a compatible public update feed. Follow [the Lok Updater standard](docs/LOK_UPDATER_STANDARD.md). This is a release requirement: validate the manifest, distinguish candidates from published releases, preserve offline history and gameplay, and track per-app coverage. The deployment approval policy remains in force.
