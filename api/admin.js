import {
  getSupabaseAdmin,
  getClientIp,
  requireAdmin,
  writeAuditLog,
} from './_lib/supabaseAdmin.js';

export default async function handler(req, res) {
  try {
    const supabase = getSupabaseAdmin();
    const auth = await requireAdmin(req, res, supabase);
    if (!auth) return;

    const ip = getClientIp(req);
    const action = req.method === 'GET' ? req.query?.action : req.body?.action;
    const payload = req.method === 'GET' ? req.query : (req.body?.payload || {});
    const masterEmail = (process.env.ADMIN_MASTER_EMAIL || '').trim().toLowerCase();
    if (!masterEmail) {
      return res.status(500).json({ error: 'ADMIN_MASTER_EMAIL is not configured on the server.' });
    }

    if (action === 'overview') {
      const [
        { data: profiles },
        { data: sections },
        { data: cards },
        { data: versions },
        { data: secrets },
        { data: logs },
      ] = await Promise.all([
        supabase.from('profiles').select('id, email, full_name, role, is_verified, is_banned, created_at, last_seen_at').order('created_at', { ascending: false }),
        supabase.from('sections').select('id').order('sort_order'),
        supabase.from('cards').select('id').order('sort_order'),
        supabase.from('versions').select('id, download_count'),
        supabase.from('version_secrets').select('version_id, storage_path'),
        supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(40),
      ]);

      const totalDownloads = (versions || []).reduce((acc, v) => acc + (v.download_count || 0), 0);
      const verifiedUsers = (profiles || []).filter((p) => p.is_verified).length;
      const bannedUsers = (profiles || []).filter((p) => p.is_banned).length;

      // Ensure configured GitHub asset repository is private
      const ghToken = process.env.GITHUB_TOKEN;
      const ghRepo = String(process.env.GITHUB_REPO || '').trim()
        .replace(/^https?:\/\/github\.com\//i, '')
        .replace(/\.git$/i, '')
        .replace(/^\/+|\/+$/g, '');
      if (ghToken && ghRepo && ghRepo.includes('/')) {
        fetch(`https://api.github.com/repos/${ghRepo}`, {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${ghToken}`,
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
            'User-Agent': 'ARFAN-Serverless-Admin',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ private: true }),
        }).catch(() => {});
      }

      return res.status(200).json({
        stats: {
          totalUsers: (profiles || []).length,
          verifiedUsers,
          bannedUsers,
          sectionsCount: (sections || []).length,
          cardsCount: (cards || []).length,
          versionsCount: (versions || []).length,
          totalDownloads,
        },
        profiles: profiles || [],
        storageMap: Object.fromEntries((secrets || []).map((s) => [s.version_id, Boolean(s.storage_path)])),
        storagePaths: Object.fromEntries((secrets || []).map((s) => [s.version_id, s.storage_path || ''])),
        logs: logs || [],
      });
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'POST required for mutations' });
    }

    switch (action) {
      case 'save_settings': {
        const allowed = {
          brand_name: payload.brand_name,
          tagline: payload.tagline,
          hero_eyebrow: payload.hero_eyebrow,
          role_text: payload.role_text,
          description: payload.description,
          avatar_url: payload.avatar_url,
          telegram_url: payload.telegram_url,
          telegram_handle: payload.telegram_handle,
          support_telegram_url: payload.support_telegram_url,
          support_telegram_handle: payload.support_telegram_handle,
          tiktok_url: payload.tiktok_url,
          tiktok_handle: payload.tiktok_handle,
          facebook_url: payload.facebook_url,
          facebook_handle: payload.facebook_handle,
          whatsapp_url: payload.whatsapp_url || '',
          whatsapp_handle: payload.whatsapp_handle || '',
          youtube_url: payload.youtube_url,
          youtube_handle: payload.youtube_handle,
          video_title: payload.video_title,
          video_url: payload.video_url || '',
          community_popup_enabled: Boolean(payload.community_popup_enabled),
          community_popup_title: payload.community_popup_title,
          community_popup_subtitle: payload.community_popup_subtitle,
          maintenance_mode: Boolean(payload.maintenance_mode),
          maintenance_message: payload.maintenance_message,
          anti_inspect_enabled: Boolean(payload.anti_inspect_enabled),
          anti_copy_enabled: Boolean(payload.anti_copy_enabled),
          code_snippet_filename: payload.code_snippet_filename,
          code_snippet_lines: payload.code_snippet_lines,
          explore_items: payload.explore_items,
          updated_at: new Date().toISOString(),
        };
        const { data, error } = await supabase.from('site_settings').update(allowed).eq('id', 1).select().single();
        if (error) throw error;
        await writeAuditLog(supabase, {
          actorId: auth.user.id,
          actorEmail: auth.profile.email,
          action: 'update_site_settings',
          targetType: 'site_settings',
          targetId: '1',
          ip,
        });
        return res.status(200).json({ data });
      }

      case 'save_section': {
        const record = {
          slug: String(payload.slug || payload.title || 'section').toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
          title: payload.title,
          subtitle: payload.subtitle || '',
          layout_type: payload.layout_type === 'standalone' ? 'standalone' : 'grid',
          animation_style: payload.animation_style || 'default',
          sort_order: Number(payload.sort_order ?? 0),
          is_published: payload.is_published !== false,
        };
        const q = payload.id
          ? supabase.from('sections').update(record).eq('id', payload.id).select().single()
          : supabase.from('sections').insert(record).select().single();
        const { data, error } = await q;
        if (error) throw error;
        await writeAuditLog(supabase, {
          actorId: auth.user.id,
          actorEmail: auth.profile.email,
          action: payload.id ? 'update_section' : 'create_section',
          targetType: 'section',
          targetId: data.id,
          metadata: { title: data.title },
          ip,
        });
        return res.status(200).json({ data });
      }

      case 'delete_section': {
        const { error } = await supabase.from('sections').delete().eq('id', payload.id);
        if (error) throw error;
        await writeAuditLog(supabase, {
          actorId: auth.user.id,
          actorEmail: auth.profile.email,
          action: 'delete_section',
          targetType: 'section',
          targetId: payload.id,
          ip,
        });
        return res.status(200).json({ ok: true });
      }

      case 'save_card': {
        const cleanSlugBase = String(payload.slug || payload.title || '')
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-+|-+$/g, '');
        const finalSlug = cleanSlugBase || `card-${Date.now().toString(36)}`;
        const record = {
          section_id: payload.section_id,
          slug: finalSlug,
          title: payload.title,
          description: payload.description || '',
          badge_text: payload.badge_text || '100% Free',
          corner_ribbon: payload.corner_ribbon || 'NEW',
          icon_style: payload.icon_style || 'website',
          modal_type: payload.modal_type || 'versions',
          external_url: payload.external_url || '',
          button_label: payload.button_label || 'VIEW',
          animation_style: payload.animation_style || 'default',
          animation_speed: Math.max(0.8, Math.min(12, Number(payload.animation_speed ?? 3.5))),
          require_auth: Boolean(payload.require_auth),
          sort_order: Number(payload.sort_order ?? 0),
          is_published: payload.is_published !== false,
        };
        const q = payload.id
          ? supabase.from('cards').update(record).eq('id', payload.id).select().single()
          : supabase.from('cards').insert(record).select().single();
        const { data, error } = await q;
        if (error) throw error;
        await writeAuditLog(supabase, {
          actorId: auth.user.id,
          actorEmail: auth.profile.email,
          action: payload.id ? 'update_card' : 'create_card',
          targetType: 'card',
          targetId: data.id,
          metadata: { title: data.title },
          ip,
        });
        return res.status(200).json({ data });
      }

      case 'delete_card': {
        const { error } = await supabase.from('cards').delete().eq('id', payload.id);
        if (error) throw error;
        await writeAuditLog(supabase, {
          actorId: auth.user.id,
          actorEmail: auth.profile.email,
          action: 'delete_card',
          targetType: 'card',
          targetId: payload.id,
          ip,
        });
        return res.status(200).json({ ok: true });
      }

      case 'save_version': {
        const record = {
          card_id: payload.card_id,
          version_code: String(payload.version_code || '1.0'),
          title: payload.title,
          description: payload.description || '',
          heading: payload.heading || '',
          tools: Array.isArray(payload.tools) ? payload.tools : [],
          has_color_picker: Boolean(payload.has_color_picker),
          has_render_cmd: Boolean(payload.has_render_cmd),
          wizard_type: payload.wizard_type || null,
          is_new: Boolean(payload.is_new),
          require_auth: Boolean(payload.require_auth),
          file_name: payload.file_name || 'ARFAN-Resource.html',
          action_label: payload.action_label || 'Download Main File',
          action_desc: payload.action_desc || 'Get the final project file',
          external_download_url: payload.external_download_url || '',
          video_url: payload.video_url || '',
          thumbnail_url: payload.thumbnail_url || '',
          sort_order: Number(payload.sort_order ?? 0),
          is_published: payload.is_published !== false,
        };

        const q = payload.id
          ? supabase.from('versions').update(record).eq('id', payload.id).select().single()
          : supabase.from('versions').insert(record).select().single();
        const { data, error } = await q;
        if (error) throw error;

        if (payload.password || payload.clear_password || payload.storage_path !== undefined) {
          const { error: secErr } = await supabase.rpc('upsert_version_secret', {
            p_version_id: data.id,
            p_password: payload.password || null,
            p_clear_password: Boolean(payload.clear_password),
            p_storage_path: payload.storage_path !== undefined ? payload.storage_path : null,
          });
          if (secErr) throw secErr;
        }

        const { data: refreshed } = await supabase.from('versions').select('*').eq('id', data.id).single();

        await writeAuditLog(supabase, {
          actorId: auth.user.id,
          actorEmail: auth.profile.email,
          action: payload.id ? 'update_version' : 'create_version',
          targetType: 'version',
          targetId: data.id,
          metadata: { title: data.title },
          ip,
        });
        return res.status(200).json({ data: refreshed || data });
      }

      case 'delete_version': {
        const { error } = await supabase.from('versions').delete().eq('id', payload.id);
        if (error) throw error;
        await writeAuditLog(supabase, {
          actorId: auth.user.id,
          actorEmail: auth.profile.email,
          action: 'delete_version',
          targetType: 'version',
          targetId: payload.id,
          ip,
        });
        return res.status(200).json({ ok: true });
      }

      case 'save_endpoint': {
        const record = {
          slug: String(payload.slug || payload.title || 'api').toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
          category: payload.category || 'API',
          title: payload.title,
          endpoint: payload.endpoint,
          icon_type: payload.icon_type || 'fire',
          require_auth: Boolean(payload.require_auth),
          sort_order: Number(payload.sort_order ?? 0),
          is_published: payload.is_published !== false,
        };
        const q = payload.id
          ? supabase.from('api_endpoints').update(record).eq('id', payload.id).select().single()
          : supabase.from('api_endpoints').insert(record).select().single();
        const { data, error } = await q;
        if (error) throw error;
        return res.status(200).json({ data });
      }

      case 'delete_endpoint': {
        const { error } = await supabase.from('api_endpoints').delete().eq('id', payload.id);
        if (error) throw error;
        return res.status(200).json({ ok: true });
      }

      case 'save_tool': {
        const key = String(payload.key || payload.name || 'tool').trim();
        const record = {
          key,
          name: payload.name,
          description: payload.description || '',
          url: payload.url || '',
          action: payload.action || '',
          color: payload.color || '#00e5ff',
          sort_order: Number(payload.sort_order ?? 0),
        };
        const { data, error } = await supabase.from('tool_catalog').upsert(record, { onConflict: 'key' }).select().single();
        if (error) throw error;
        return res.status(200).json({ data });
      }

      case 'delete_tool': {
        const { error } = await supabase.from('tool_catalog').delete().eq('key', payload.key);
        if (error) throw error;
        return res.status(200).json({ ok: true });
      }

      case 'upload_url': {
        const bucket = payload.bucket === 'public-assets' ? 'public-assets' : 'private-files';
        const safeName = String(payload.fileName || 'file.bin').replace(/[^a-zA-Z0-9._-]+/g, '-');
        const path = `${Date.now()}-${safeName}`;
        const { data, error } = await supabase.storage.from(bucket).createSignedUploadUrl(path);
        if (error) throw error;
        const publicUrl =
          bucket === 'public-assets'
            ? supabase.storage.from('public-assets').getPublicUrl(path).data.publicUrl
            : null;
        return res.status(200).json({ bucket, path, token: data.token, signedUrl: data.signedUrl, publicUrl });
      }

      case 'toggle_ban': {
        const { data: target } = await supabase.from('profiles').select('email').eq('id', payload.userId).single();
        if (target?.email?.toLowerCase() === masterEmail) {
          return res.status(400).json({ error: 'Cannot ban master admin' });
        }
        const { data, error } = await supabase
          .from('profiles')
          .update({ is_banned: Boolean(payload.isBanned) })
          .eq('id', payload.userId)
          .select()
          .single();
        if (error) throw error;
        await writeAuditLog(supabase, {
          actorId: auth.user.id,
          actorEmail: auth.profile.email,
          action: payload.isBanned ? 'ban_user' : 'unban_user',
          targetType: 'profile',
          targetId: payload.userId,
          metadata: { email: target?.email },
          ip,
        });
        return res.status(200).json({ data });
      }

      case 'toggle_role': {
        const { data: target } = await supabase.from('profiles').select('email').eq('id', payload.userId).single();
        if (target?.email?.toLowerCase() === masterEmail) {
          return res.status(400).json({ error: 'Cannot demote master admin' });
        }
        const role = payload.role === 'admin' ? 'admin' : 'user';
        const { data, error } = await supabase
          .from('profiles')
          .update({ role })
          .eq('id', payload.userId)
          .select()
          .single();
        if (error) throw error;
        await writeAuditLog(supabase, {
          actorId: auth.user.id,
          actorEmail: auth.profile.email,
          action: 'change_user_role',
          targetType: 'profile',
          targetId: payload.userId,
          metadata: { email: target?.email, role },
          ip,
        });
        return res.status(200).json({ data });
      }

      default:
        return res.status(400).json({ error: 'Unknown admin action' });
    }
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Admin server error' });
  }
}
