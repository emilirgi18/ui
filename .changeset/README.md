# Changesets

Every pull request that changes what the package does adds one: `npx changeset`, pick the bump
(patch, minor, major; while on 0.x a breaking change is a minor and says so), and write one or two
sentences for the people who use the package. Merging to `main` opens a "Version packages" pull
request; merging that one publishes to npm.
