// ══════════════════════════════════════════════════════════════
// Connexion à Supabase (la base de données de GRAMO)
// Colle ici l'adresse du projet et la clé « anon / publishable ».
// Ces deux valeurs sont PUBLIQUES : la sécurité vient des règles (RLS)
// écrites dans supabase/schema.sql.
// ⚠️ Ne mets JAMAIS ici la clé « service_role » (elle ouvre tout).
// Laisse vide : l'appli marche comme avant, tout reste sur le téléphone.
// ══════════════════════════════════════════════════════════════
const GRAMO_SUPABASE = {
    url: '',     // ex : 'https://abcdefgh.supabase.co'
    cle: '',     // ex : 'eyJhbGciOi...' ou 'sb_publishable_...'
};
