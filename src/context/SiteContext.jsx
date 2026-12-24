import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, DEFAULT_SETTINGS } from '../lib/supabase';
import { TOOL_CATALOG, WEBSITE_VERSIONS, BOT_VERSIONS, API_ENDPOINTS } from '../data/siteData';

const SiteContext = createContext(null);

const DEMO_SECTIONS = [
  {
    id: 'demo-sec-1',
    slug: 'mobile-and-pc',
    title: 'MOBILE AND PC',
    subtitle: 'Free tools for mobile and PC — watch the video guide, then download the main file.',
    layout_type: 'grid',
    animation_style: 'default',
    is_published: true,
    sort_order: 1,
  },
  {
    id: 'demo-sec-2',
    slug: 'pc-tools',
    title: 'PC SOFTWARE',
    subtitle: 'Essential desktop utilities & developer kits.',
    layout_type: 'standalone',
    animation_style: 'default',
    is_published: true,
    sort_order: 2,
  },
];

const DEMO_CARDS = [
  { id: 'demo-card-1', section_id: 'demo-sec-1', slug: 'free-website', title: 'Free Website', corner_ribbon: 'WEB', badge_text: '100% Free', button_label: 'VIEW', icon_style: 'website', modal_type: 'website_versions', animation_style: 'default', animation_speed: 3.5, require_auth: false, is_published: true, sort_order: 1 },
  { id: 'demo-card-2', section_id: 'demo-sec-1', slug: 'apk-building', title: 'Apk Building', corner_ribbon: 'APK', badge_text: '100% Free', button_label: 'VIEW', icon_style: 'apk', modal_type: 'apk_builder', animation_style: 'default', animation_speed: 3.5, require_auth: false, is_published: true, sort_order: 2 },
  { id: 'demo-card-3', section_id: 'demo-sec-1', slug: 'bot-making', title: 'Bot Making', corner_ribbon: 'BOT', badge_text: '100% Free', button_label: 'VIEW', icon_style: 'bot', modal_type: 'bot_versions', animation_style: 'default', animation_speed: 3.5, require_auth: false, is_published: true, sort_order: 3 },
  { id: 'demo-card-4', section_id: 'demo-sec-1', slug: 'security', title: 'Security', corner_ribbon: 'SEC', badge_text: '100% Free', button_label: 'VIEW', icon_style: 'security', modal_type: 'security_tools', animation_style: 'default', animation_speed: 3.5, require_auth: false, is_published: true, sort_order: 4 },
  { id: 'demo-card-5', section_id: 'demo-sec-1', slug: 'api-key', title: 'Api Key', corner_ribbon: 'API', badge_text: '100% Free', button_label: 'VIEW', icon_style: 'api', modal_type: 'api_hub', animation_style: 'default', animation_speed: 3.5, require_auth: false, is_published: true, sort_order: 5 },
  { id: 'demo-card-6', section_id: 'demo-sec-1', slug: 'review-project', title: 'Review Project', corner_ribbon: 'REV', badge_text: '100% Free', button_label: 'VIEW', icon_style: 'review', modal_type: 'review_project', animation_style: 'default', animation_speed: 3.5, require_auth: false, is_published: true, sort_order: 6 },
  { id: 'demo-card-7', section_id: 'demo-sec-2', slug: 'pc-tools', title: 'PC Tools', corner_ribbon: 'TOOLS', badge_text: '100% Free', button_label: 'VIEW', icon_style: 'pctools', modal_type: 'pc_tools', animation_style: 'default', animation_speed: 3.5, require_auth: false, is_published: true, sort_order: 7 },
];

const DEMO_VERSIONS = [
  ...WEBSITE_VERSIONS.slice(0, 6).map((v, i) => ({
    id: `demo-web-${i}`,
    card_id: 'demo-card-1',
    version_tag: v.id,
    title: v.title,
    subtitle: v.desc,
    description: v.desc,
    tools: v.tools || [],
    wizard_type: v.hasWizard || null,
    has_color_picker: Boolean(v.hasColorPicker),
    has_render_cmd: Boolean(v.hasRenderCmd),
    is_new: Boolean(v.isNew),
    require_auth: false,
    is_published: true,
    sort_order: i + 1,
  })),
  ...BOT_VERSIONS.map((v, i) => ({
    id: `demo-bot-${i}`,
    card_id: 'demo-card-3',
    version_tag: v.id,
    title: v.title,
    subtitle: v.subtitle,
    description: v.actionDesc,
    tools: v.tools || [],
    is_new: Boolean(v.isNew),
    require_auth: false,
    is_published: true,
    sort_order: i + 1,
  })),
];

const DEMO_APIS = API_ENDPOINTS.map((a, i) => ({
  id: a.id,
  slug: a.id,
  category: a.category,
  title: a.title,
  endpoint: a.endpoint,
  icon_type: a.type,
  require_auth: false,
  is_published: true,
  sort_order: i + 1,
}));

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [sections, setSections] = useState([]);
  const [cards, setCards] = useState([]);
  const [versions, setVersions] = useState([]);
  const [apiEndpoints, setApiEndpoints] = useState([]);
  const [toolCatalog, setToolCatalog] = useState({});
  const [loadingSite, setLoadingSite] = useState(true);

  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const loadSiteData = useCallback(async () => {
    if (!supabase) {
      setSettings(DEFAULT_SETTINGS);
      setSections(DEMO_SECTIONS);
      setCards(DEMO_CARDS);
      setVersions(DEMO_VERSIONS);
      setApiEndpoints(DEMO_APIS);
      setToolCatalog(TOOL_CATALOG);
      setLoadingSite(false);
      return;
    }

    try {
      const [
        { data: sData },
        { data: secData },
        { data: cardData },
        { data: verData },
        { data: apiData },
        { data: toolData },
      ] = await Promise.all([
        supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('sections').select('*').order('sort_order', { ascending: true }),
        supabase.from('cards').select('*').order('sort_order', { ascending: true }),
        supabase.from('versions').select('*').order('sort_order', { ascending: true }),
        supabase.from('api_endpoints').select('*').order('sort_order', { ascending: true }),
        supabase.from('tool_catalog').select('*').order('sort_order', { ascending: true }),
      ]);

      if (sData) setSettings({ ...DEFAULT_SETTINGS, ...sData });
      if (secData) setSections(secData);
      if (cardData) setCards(cardData);
      if (verData) setVersions(verData);
      if (apiData) setApiEndpoints(apiData);
      if (toolData) {
        const map = {};
        for (const t of toolData) {
          map[t.key] = { ...t, desc: t.description };
        }
        setToolCatalog(map);
      }
    } catch {
      // Retain defaults on network errors
    } finally {
      setLoadingSite(false);
    }
  }, []);

  const loadProfile = useCallback(async (uid) => {
    if (!supabase || !uid) {
      setProfile(null);
      return null;
    }
    const { data } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle();
    setProfile(data || null);
    return data || null;
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!supabase) {
      setUser(null);
      setProfile(null);
      return null;
    }
    const { data } = await supabase.auth.getUser();
    if (data?.user) {
      setUser(data.user);
      return loadProfile(data.user.id);
    }
    setUser(null);
    setProfile(null);
    return null;
  }, [loadProfile]);

  useEffect(() => {
    loadSiteData();
    if (!supabase) return undefined;

    const channel = supabase
      .channel('arfan-realtime-cms')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, () => loadSiteData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sections' }, () => loadSiteData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cards' }, () => loadSiteData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'versions' }, () => loadSiteData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'api_endpoints' }, () => loadSiteData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tool_catalog' }, () => loadSiteData())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadSiteData]);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return undefined;
    }
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const sess = data?.session || null;
      setSession(sess);
      setUser(sess?.user || null);
      if (sess?.user) {
        loadProfile(sess.user.id).finally(() => mounted && setAuthLoading(false));
      } else {
        setAuthLoading(false);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession || null);
      setUser(nextSession?.user || null);
      if (nextSession?.user) {
        loadProfile(nextSession.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      sub?.subscription?.unsubscribe();
    };
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
  }, []);

  const isVerified = Boolean(profile?.is_verified && !profile?.is_banned);
  const isAdmin = Boolean(profile?.role === 'admin' && isVerified);

  return (
    <SiteContext.Provider
      value={{
        settings,
        sections,
        cards,
        versions,
        apiEndpoints,
        toolCatalog,
        loadingSite,
        reloadSiteData: loadSiteData,
        session,
        user,
        profile,
        authLoading,
        isVerified,
        isAdmin,
        signOut,
        refreshProfile,
        authModalOpen,
        setAuthModalOpen,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
