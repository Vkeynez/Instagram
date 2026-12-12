# Posting to Instagram automatically: requirements

Short version: possible through Instagram's official API. Not possible (and not advisable) with a username and password.

## Why not username and password

Scripted logins break Instagram's terms of service, often trip 2FA or security checks, and can get the account locked or banned. Use the official API.

## What the owner of the account needs to provide

1. **A Professional account** (Business or Creator). Free: Instagram app, Settings, Account type and tools.
   Depending on the API route, a **Facebook Page linked to the account** may also be needed. Meta's newer "Instagram Login" route does not require one.
2. **A Meta developer app.** Create a free developer account and an app at developers.facebook.com, add the Instagram product, and request the content-publishing permission (`instagram_content_publish` or `instagram_business_content_publish`, depending on route). For your own account, the app can stay in Development mode without app review if you are an admin or tester of the app.
3. **A long-lived access token** (valid about 60 days, then refresh it) and the numeric **Instagram account ID** (not the handle).
   Never paste the token into chat or commit it. Enter it through a secure credential form or an environment secret.
4. **A place for the video.** The simple route needs the MP4 at a public URL (for example a storage bucket you control). Instagram also offers resumable direct upload for reels, which may avoid the hosting step; untested here.
5. **Network access** to `graph.facebook.com` (and possibly `graph.instagram.com`) from wherever the posting script runs.
6. **Explicit sign-off before publishing.** Review the final video, caption and hashtags, then say "post it".

## Video format limits the current reel already meets

9:16, H.264 video with AAC audio, within the reel length limit (28.4 s).

## Typical API flow (for the script to be written once the above exists)

1. Create a media container: `POST /{ig-user-id}/media` with `media_type=REELS`, `video_url` (or the resumable upload), and `caption`.
2. Poll the container's `status_code` until it is `FINISHED`.
3. Publish: `POST /{ig-user-id}/media_publish` with `creation_id`.

Endpoint names and permissions change; check Meta's current Instagram Platform documentation before building.
