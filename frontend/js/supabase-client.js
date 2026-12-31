// Creates one Supabase connection for the whole site, available as window.sb
if (window.supabase && window.APP_CONFIG) {
    window.sb = window.supabase.createClient(
        window.APP_CONFIG.SUPABASE_URL,
        window.APP_CONFIG.SUPABASE_PUBLISHABLE_KEY
    );
} else {
    console.error("Supabase did not load. Check your internet connection and script order.");
}
