<?php
// Content panel settings. Copy this file to the server as
//   <folder that contains public_html>/ftc-admin/config.php
// i.e. NEXT TO public_html, never inside it. Do not commit the real file.
return [
    // From `npm run admin-password`.
    'password_hash' => 'pbkdf2$sha256$210000$REPLACE$REPLACE',

    // Fine-grained GitHub token, only for ftc-website/website, with
    // Contents: Read and write, Actions: Read (Metadata: Read is automatic).
    'github_token' => 'github_pat_REPLACE',

    'repo' => 'ftc-website/website',
    'branch' => 'main',
    'site_url' => 'https://financialtransparency.org',
    'commit_email' => 'info@financialtransparency.org',

    // Largest single file the panel accepts (MB). Hostinger's PHP limits
    // (upload_max_filesize, post_max_size) must be at least this big.
    'max_upload_mb' => 40,
];
