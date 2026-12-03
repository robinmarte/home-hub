# HomeHub, hosted

The installable HomeHub site, built by `tools/build_hosted.py` in the studio repo from the household free pack.
Cloudflare Pages serves this folder. Data lives in Supabase behind row level security; the key in `index.html` is
Supabase's publishable key, which is meant to be public.
