# HomeHub, hosted

The installable site Cloudflare Pages serves. The portfolio overview is the repository [README](../README.md).

`index.html` is the app. The key it embeds is Supabase's publishable key, which is meant to be public. Service credentials are not in this folder. Data lives in Supabase behind row level security.

A private studio builds this folder from a household-free pack (`tools/build_hosted.py`). The pack check has to pass before a build is copied here. That studio is not part of this repository.
