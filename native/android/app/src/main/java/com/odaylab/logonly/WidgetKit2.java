package com.odaylab.logonly;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.net.Uri;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

/** 위젯 2 (2026-11-30): 프리타임·퀵로그 2×1, 데일리케어 4×1, 일정 2×1·2×2·4×1·4×5, 공통 크기·색 */
public class WidgetKit2 {
    static final String[] WK = {"일", "월", "화", "수", "목", "금", "토"};

    static float dp(Context ctx) { return ctx.getResources().getDisplayMetrics().density; }
    static int dens(Context ctx) { return ctx.getResources().getDisplayMetrics().densityDpi; }

    /** 위젯 크기(dp): {너비, 높이} — 미리보기면 미리보기 크기 */
    static int[] size(Context ctx, int id, int defW, int defH) {
        int w = 0, h = 0;
        try {
            android.os.Bundle o = AppWidgetManager.getInstance(ctx).getAppWidgetOptions(id);
            if (o != null) { w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0); h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0); }
        } catch (Exception ignored) {}
        if (WidgetKit.PREVIEW && WidgetKit.PREVIEW_W_DP > 0) w = WidgetKit.PREVIEW_W_DP;
        return new int[]{w > 0 ? w : defW, h > 0 ? h : defH};
    }
    /** 높이 고정: 칸 높이의 ratio만 쓰고 위아래는 비움 (기준은 지금까지 본 가장 큰 칸) — 반환: 실제 위젯 높이(dp) */
    static int fit(Context ctx, RemoteViews v, int id, String key, float ratio, int minDp) {
        int hDp = size(ctx, id, 0, 0)[1];
        if (hDp <= 0) return 0;
        SharedPreferences sp = ctx.getSharedPreferences(RoutineWidgetProvider.PREFS, Context.MODE_PRIVATE);
        int ref = sp.getInt(key, 0);
        if (hDp > ref) { ref = hDp; sp.edit().putInt(key, ref).apply(); }
        int cap = Math.min(hDp, Math.max(minDp, Math.round(ref * ratio)));
        int pad = Math.max(0, (hDp - cap) / 2);
        int px = Math.round(pad * dp(ctx));
        v.setViewPadding(R.id.smallRoot, 0, px, 0, px);
        return cap;
    }
    static int hex(String h, int def) { return WidgetKit.hex(h, def); }
    /** 위젯 묶음 색: rt(루틴) · ft(프리타임) · ql(퀵로그) · cal(일정) → {진한, 연한, 글씨용 진한} */
    static int[] acc(Context ctx, JSONObject c, String fam) {
        boolean dk = RoutineWidgetProvider.dark(ctx, c);
        JSONObject a = RoutineWidgetProvider.data(ctx).optJSONObject("acc");
        JSONObject f = a == null ? null : a.optJSONObject(fam);
        if (f == null) { int[] col = RoutineWidgetProvider.colors(ctx, c); int[] t = WidgetKit.tint(ctx, c); return new int[]{col[4], t[0], t[1]}; }
        if (dk) { int main = hex(f.optString("d"), 0xFF86B8F4); return new int[]{main, softDark(main), hex(f.optString("dd"), 0xFFC2DCFB)}; }
        return new int[]{hex(f.optString("l"), 0xFF3B82D6), hex(f.optString("lt"), 0xFFE6F1FD), hex(f.optString("ld"), 0xFF285A9A)};
    }
    /** 네모난 위젯은 캡슐 모양 없이 */
    static JSONObject noCapsule(JSONObject c) { return "full".equals(c.optString("radius")) ? withRadius(c, "20") : c; }
    /** 다크 모드 버튼·도형 바탕: 어두운 바탕에 색을 34% 섞어 잘 보이게 */
    static int softDark(int accent) { return DailyCareBarService.mix(0xFF1C2321, accent, 0.34f); }
    static void base(Context ctx, RemoteViews v, JSONObject c, String defRadius) {
        WidgetKit.bg(ctx, v, c);
        if (!c.has("opacity")) v.setInt(R.id.widgetBgImg, "setImageAlpha", Math.round(80 * 2.55f));
        v.setImageViewResource(R.id.widgetBgImg, WidgetKit.cornerRes(c.has("radius") ? c : withRadius(c, defRadius)));
        WidgetKit.SYS_FONT = "system".equals(c.optString("face", "app"));
    }
    static JSONObject withRadius(JSONObject c, String r) { try { JSONObject x = new JSONObject(c.toString()); x.put("radius", r); return x; } catch (Exception e) { return c; } }
    static PendingIntent sync(Context ctx, int id, int code) { return WidgetKit.input(ctx, "__sync", code + id); }
    static PendingIntent wq(Context ctx, String rid, int code) { return WidgetKit.input(ctx, rid, code); }
    static PendingIntent open(Context ctx, String what, int code) { return WidgetKit.openScreen(ctx, what, code); }

    /* ---------- 글씨 그림 ---------- */
    static android.text.TextPaint p(Context ctx, float sp, boolean semi, int color) { return WidgetKit.paint(ctx, sp, semi, color); }
    static String fit(android.text.TextPaint p, String s, float w) { return android.text.TextUtils.ellipsize(s == null ? "" : s, p, Math.max(8, w), android.text.TextUtils.TruncateAt.END).toString(); }
    static Bitmap bmp(Context ctx, int w, int h) { Bitmap b = Bitmap.createBitmap(Math.max(1, w), Math.max(1, h), Bitmap.Config.ARGB_8888); b.setDensity(dens(ctx)); return b; }

    /** 날짜 칸: 요일 / 일 / (월) */
    static Bitmap dateBox(Context ctx, int w, int h, int bg, int fg, boolean month, float radius) {
        float d = dp(ctx);
        Bitmap b = bmp(ctx, w, h); Canvas cv = new Canvas(b);
        Paint pb = new Paint(Paint.ANTI_ALIAS_FLAG); pb.setColor(bg);
        cv.drawRoundRect(new RectF(0, 0, w, h), radius, radius, pb);
        Calendar now = Calendar.getInstance();
        android.text.TextPaint a = p(ctx, 12f, false, fg), n = p(ctx, month ? 21f : 18f, true, fg), m = p(ctx, 11f, false, fg);
        a.setTextAlign(Paint.Align.CENTER); n.setTextAlign(Paint.Align.CENTER); m.setTextAlign(Paint.Align.CENTER);
        String wd = WK[now.get(Calendar.DAY_OF_WEEK) - 1], dd = String.valueOf(now.get(Calendar.DAY_OF_MONTH)), mm = (now.get(Calendar.MONTH) + 1) + "월";
        float ha = a.getFontMetrics().descent - a.getFontMetrics().ascent, hn = n.getFontMetrics().descent - n.getFontMetrics().ascent, hm = month ? m.getFontMetrics().descent - m.getFontMetrics().ascent : 0;
        float total = ha + hn + hm, y = (h - total) / 2f;
        cv.drawText(wd, w / 2f, y - a.getFontMetrics().ascent, a); y += ha;
        cv.drawText(dd, w / 2f, y - n.getFontMetrics().ascent, n); y += hn;
        if (month) cv.drawText(mm, w / 2f, y - m.getFontMetrics().ascent, m);
        return b;
    }
    /** 일정 목록 그림: 색 막대 + 시각 + 제목 */
    static float drawEvents(Context ctx, Canvas cv, JSONArray evs, float x, float y, float w, float maxY, int text, int muted, int maxN, float sp) {
        float d = dp(ctx);
        android.text.TextPaint t = p(ctx, sp, false, text), tm = p(ctx, sp - 2f, false, muted);
        Paint bar = new Paint(Paint.ANTI_ALIAS_FLAG);
        float lh = (t.getFontMetrics().descent - t.getFontMetrics().ascent) + 7 * d;
        int n = evs == null ? 0 : evs.length(), shown = 0;
        for (int i = 0; i < n && shown < maxN; i++) {
            if (y + lh > maxY + 1) break;
            JSONObject e = evs.optJSONObject(i);
            bar.setColor(hex(e.optString("c"), 0xFF3A8A4C));
            float cy = y + lh / 2f;
            cv.drawRoundRect(new RectF(x, cy - 6.5f * d, x + 3 * d, cy + 6.5f * d), 1.5f * d, 1.5f * d, bar);
            float tx = x + 9 * d;
            String h = e.optBoolean("a") ? "종일" : e.optString("h");
            float base = cy - (t.getFontMetrics().ascent + t.getFontMetrics().descent) / 2f;
            cv.drawText(h, tx, base, tm);
            tx += tm.measureText("00:00") + 6 * d;
            cv.drawText(fit(t, e.optString("t"), x + w - tx), tx, base, t);
            y += lh; shown++;
        }
        if (n > shown && y + lh * 0.8f <= maxY + 1) { cv.drawText("+" + (n - shown), x + 9 * d, y + lh / 2f - (tm.getFontMetrics().ascent + tm.getFontMetrics().descent) / 2f, tm); y += lh; }
        if (n == 0) { cv.drawText("일정 없음", x, y + lh / 2f - (tm.getFontMetrics().ascent + tm.getFontMetrics().descent) / 2f, tm); y += lh; }
        return y;
    }

    /* ======================= 프리타임 · 퀵로그 2×1 ======================= */
    static RemoteViews ftql(Context ctx, int id, JSONObject c) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.widget_ftql);
        base(ctx, v, c, "full");
        fit(ctx, v, id, "capRefSmall", 0.75f, 52);
        int[] col = RoutineWidgetProvider.colors(ctx, c), ft = acc(ctx, c, "ft"), ql = acc(ctx, c, "ql");
        boolean dk = RoutineWidgetProvider.dark(ctx, c);
        JSONObject d = RoutineWidgetProvider.data(ctx), tm = d.optJSONObject("timer");
        boolean run = tm != null && tm.optLong("start") > 0 && tm.optBoolean("free");
        v.setInt(R.id.ftBg, "setColorFilter", run ? ft[0] : ft[1]);
        int fg = run ? (dk ? 0xFF14201B : 0xFFFFFFFF) : ft[2];
        if (run) {
            v.setImageViewBitmap(R.id.ftLabel, WidgetKit.txt(ctx, 12f, true, fg, WidgetKit2.cut(tm.optString("name"), 10), 0));
            v.setViewVisibility(R.id.ftMain, View.GONE);
            v.setViewVisibility(R.id.ftChrono, View.VISIBLE);
            v.setTextColor(R.id.ftChrono, fg);
            v.setTextViewTextSize(R.id.ftChrono, android.util.TypedValue.COMPLEX_UNIT_SP, 17f);
            long baseT = android.os.SystemClock.elapsedRealtime() - Math.max(0, System.currentTimeMillis() - tm.optLong("start"));
            v.setChronometer(R.id.ftChrono, baseT, null, true);
        } else {
            v.setImageViewBitmap(R.id.ftLabel, WidgetKit.txt(ctx, 12.5f, true, fg, "FREE TIME", 0));
            v.setViewVisibility(R.id.ftMain, View.VISIBLE);
            v.setViewVisibility(R.id.ftChrono, View.GONE);
            v.setImageViewBitmap(R.id.ftMain, WidgetKit.txt(ctx, 17f, true, fg, "시작하기", 0));
        }
        v.setInt(R.id.qlBg, "setColorFilter", ql[1]);
        v.setImageViewBitmap(R.id.qlPlus, WidgetKit.txt(ctx, 24f, false, ql[2], "+", 0));
        v.setInt(R.id.smallSync, "setColorFilter", col[2]);
        v.setOnClickPendingIntent(R.id.ftBtn, wq(ctx, "__ft", 11000 + id));
        v.setOnClickPendingIntent(R.id.qlBtn, wq(ctx, "__ql", 11100 + id));
        v.setOnClickPendingIntent(R.id.smallSync, sync(ctx, id, 11200));
        return v;
    }
    /** 루틴 2×1과 같은 큰 글씨 (글씨 크기 설정 따라) */
    static float big(JSONObject c) { String f = c.optString("font", "m"); return "s".equals(f) ? 17f : "l".equals(f) ? 21f : 19f; }
    static String cut(String s, int n) { s = s == null ? "" : s; return s.length() > n ? s.substring(0, n) + "…" : s; }

    /* ======================= 데일리케어 4×1 ======================= */
    static RemoteViews dcBar(Context ctx, int id, JSONObject c) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.widget_dcbar);
        c = noCapsule(c);
        base(ctx, v, c, "20");
        fit(ctx, v, id, "capRefBar", 0.85f, 64);
        int[] col = RoutineWidgetProvider.colors(ctx, c);
        v.setInt(R.id.smallSync, "setColorFilter", col[2]);
        v.setOnClickPendingIntent(R.id.smallSync, sync(ctx, id, 11300));
        JSONArray dc = dcRows(ctx, c);
        if (WidgetKit.PREVIEW) {
            v.setViewVisibility(R.id.dcGrid, View.GONE);
            v.setViewVisibility(R.id.dcEmpty, View.VISIBLE);
            v.setImageViewBitmap(R.id.dcEmpty, dcPreview(ctx, id, c, dc));
            return v;
        }
        Intent svc = new Intent(ctx, DailyCareBarService.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
        svc.setData(Uri.parse("logonly://dcbar/" + id));
        v.setRemoteAdapter(R.id.dcGrid, svc);
        Intent tap = new Intent(ctx, WidgetInputActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
        v.setPendingIntentTemplate(R.id.dcGrid, PendingIntent.getActivity(ctx, 11400 + id, tap, fl));
        return v;
    }
    /** 위젯 설정에서 고른 데일리케어 항목만 (안 골랐으면 전부) */
    static JSONArray dcRows(Context ctx, JSONObject c) {
        JSONArray a = RoutineWidgetProvider.data(ctx).optJSONArray("dc"), ids = c.optJSONArray("dcIds");
        if (a == null) return new JSONArray();
        if (ids == null || ids.length() == 0) return a;
        java.util.Set<String> want = new java.util.HashSet<>();
        for (int i = 0; i < ids.length(); i++) want.add(ids.optString(i));
        JSONArray out = new JSONArray();
        for (int i = 0; i < a.length(); i++) { JSONObject it = a.optJSONObject(i); if (it != null && want.contains(it.optString("id"))) out.put(it); }
        return out;
    }
    /** 상자 크기(px): {너비, 높이} */
    static int[] dcBoxSize(Context ctx, int id) {
        float d = dp(ctx);
        int[] s = size(ctx, id, 340, 100);
        SharedPreferences sp = ctx.getSharedPreferences(RoutineWidgetProvider.PREFS, Context.MODE_PRIVATE);
        int ref = Math.max(sp.getInt("capRefBar", 0), s[1]);
        int capDp = Math.min(s[1], Math.max(64, Math.round(ref * 0.85f)));
        int innerW = Math.round((s[0] - 8 - 4 - 24) * d), innerH = Math.round((capDp - 14) * d);
        int w = Math.round((innerW - 12 * d) / 3f);
        return new int[]{Math.max(40, w), Math.max(40, innerH)};
    }
    /** 상자 하나 그림 (가운데 맞춤: 아이콘·이름 / 값·목표) — 아래 버튼 자리는 비워 둠 */
    static Bitmap dcBox(Context ctx, JSONObject it, int w, int h, boolean dk) {
        float d = dp(ctx);
        Bitmap b = bmp(ctx, w, h); Canvas cv = new Canvas(b);
        int fg = hex(it.optString(dk ? "fgD" : "fg"), 0xFF3F9C7C), bg = dk ? softDark(fg) : hex(it.optString("bg"), 0xFFE8F3EE);
        int text = dk ? 0xFFE6ECE9 : 0xFF26302B, muted = dk ? 0xFFA9B5AF : 0xFF7D8983;
        boolean btn = it.optJSONArray("q") != null && it.optJSONArray("q").length() > 0;
        float area = h - (btn ? 34 * d : 0);
        android.text.TextPaint pn = p(ctx, 13f, true, text), pv = p(ctx, 16f, true, fg), pg = p(ctx, 11f, false, muted);
        float r = 9.5f * d, nh = Math.max(2 * r, pn.getFontMetrics().descent - pn.getFontMetrics().ascent), vh = pv.getFontMetrics().descent - pv.getFontMetrics().ascent;
        String name = it.optString("name"), val = it.optString("val"), goal = it.optString("goal");
        boolean two = area >= nh + vh + 12 * d;
        float y0 = two ? (area - nh - vh - 3 * d) / 2f : (area - nh) / 2f;
        /* 1줄: 아이콘 + 이름 (가운데) */
        float nameW = Math.min(pn.measureText(name), w - 2 * r - 22 * d);
        String nm = fit(pn, name, nameW + 1);
        float rowW = 2 * r + 6 * d + pn.measureText(nm), x = (w - rowW) / 2f, cy = y0 + nh / 2f;
        Paint pc = new Paint(Paint.ANTI_ALIAS_FLAG); pc.setColor(bg);
        cv.drawCircle(x + r, cy, r, pc);
        try {
            String ic = it.optString("ic");
            if (!ic.isEmpty()) {
                byte[] raw = android.util.Base64.decode(ic, android.util.Base64.DEFAULT);
                Bitmap icb = android.graphics.BitmapFactory.decodeByteArray(raw, 0, raw.length);
                Paint pi = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
                pi.setColorFilter(new android.graphics.PorterDuffColorFilter(fg, android.graphics.PorterDuff.Mode.SRC_IN));
                float sz = r * 1.15f;
                cv.drawBitmap(icb, null, new RectF(x + r - sz / 2, cy - sz / 2, x + r + sz / 2, cy + sz / 2), pi);
            }
        } catch (Exception ignored) {}
        cv.drawText(nm, x + 2 * r + 6 * d, cy - (pn.getFontMetrics().ascent + pn.getFontMetrics().descent) / 2f, pn);
        /* 2줄: 값 / 목표 (가운데) */
        if (two) {
            String vs = fit(pv, val, w - 12 * d), gs = goal.isEmpty() ? "" : " / " + goal;
            float gw = pg.measureText(gs);
            if (pv.measureText(vs) + gw > w - 12 * d) gs = "";
            float tw = pv.measureText(vs) + pg.measureText(gs), vx = (w - tw) / 2f, vy = y0 + nh + 3 * d - pv.getFontMetrics().ascent;
            cv.drawText(vs, vx, vy, pv);
            if (!gs.isEmpty()) cv.drawText(gs, vx + pv.measureText(vs), vy, pg);
        }
        return b;
    }
    static Bitmap dcPreview(Context ctx, int id, JSONObject c, JSONArray dc) {
        int[] s = dcBoxSize(ctx, id);
        boolean dk = RoutineWidgetProvider.dark(ctx, c);
        float d = dp(ctx);
        int n = dc == null ? 0 : Math.min(3, dc.length());
        Bitmap b = bmp(ctx, s[0] * 3 + Math.round(12 * d), s[1]); Canvas cv = new Canvas(b);
        Paint box = new Paint(Paint.ANTI_ALIAS_FLAG); box.setColor(dk ? 0xFF2C3531 : 0xFFFFFFFF);
        for (int i = 0; i < n; i++) {
            float ox = i * (s[0] + 6 * d);
            cv.drawRoundRect(new RectF(ox, 0, ox + s[0], s[1]), 12 * d, 12 * d, box);
            cv.drawBitmap(dcBox(ctx, dc.optJSONObject(i), s[0], s[1], dk), ox, 0, null);
        }
        return b;
    }

    /* ======================= 일정 ======================= */
    static JSONObject cal(Context ctx) { JSONObject c = RoutineWidgetProvider.data(ctx).optJSONObject("cal"); return c == null ? new JSONObject() : c; }
    static PendingIntent openCal(Context ctx, String key, int code) { return open(ctx, "cal:" + key, code); }
    static String todayKey() { Calendar n = Calendar.getInstance(); return String.format("%04d-%02d-%02d", n.get(Calendar.YEAR), n.get(Calendar.MONTH) + 1, n.get(Calendar.DAY_OF_MONTH)); }

    static RemoteViews cal21(Context ctx, int id, JSONObject c) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.widget_cal21);
        base(ctx, v, c, "full");
        int capDp = fit(ctx, v, id, "capRefSmall", 0.75f, 52);
        int[] col = RoutineWidgetProvider.colors(ctx, c), a = acc(ctx, c, "cal");
        float d = dp(ctx);
        int hpx = Math.round(50 * d);
        v.setImageViewBitmap(R.id.calDate, dateBox(ctx, hpx, hpx, a[1], a[2], false, hpx / 2f));
        v.setInt(R.id.smallBar, "setColorFilter", a[0]);
        v.setInt(R.id.smallSync, "setColorFilter", col[2]);
        JSONObject cl = cal(ctx);
        int[] s = size(ctx, id, 180, 80);
        int textW = Math.round((s[0] - 10 - 12 - 12 - 50) * d);
        if (!cl.optBoolean("on")) {
            WidgetKit.title(ctx, v, "일정", "", col, textW - Math.round(26 * d));
            v.setImageViewBitmap(R.id.smallNameImg, WidgetKit.txt(ctx, big(c) - 2, true, col[2], "캘린더 연결 필요", textW));
        } else {
            JSONArray t = cl.optJSONArray("today");
            int n = t == null ? 0 : t.length();
            JSONObject next = null; long now = System.currentTimeMillis();
            for (int i = 0; i < n; i++) { JSONObject e = t.optJSONObject(i); if (!e.optBoolean("a") && e.optLong("b") >= now - 30 * 60000L) { next = e; break; } }
            if (next == null && n > 0) next = t.optJSONObject(0);
            WidgetKit.title(ctx, v, "오늘", String.valueOf(n), col, textW - Math.round(26 * d));
            String main = next == null ? "일정 없음" : (next.optBoolean("a") ? "" : next.optString("h") + " ") + next.optString("t");
            v.setImageViewBitmap(R.id.smallNameImg, WidgetKit.txt(ctx, big(c), true, next == null ? col[2] : col[1], main, textW - Math.round(4 * d)));
        }
        v.setOnClickPendingIntent(R.id.calMain, openCal(ctx, todayKey(), 12000 + id));
        v.setOnClickPendingIntent(R.id.smallSync, sync(ctx, id, 12100));
        return v;
    }

    /** 일정 줄: 시각(작게) + 제목(2×1 '오늘'과 같은 글씨) */
    static float evRows(Context ctx, Canvas cv, JSONArray evs, float x, float y, float w, float maxY, int text, int muted, int maxN) {
        float d = dp(ctx);
        android.text.TextPaint t = p(ctx, 14f, true, text), tm = p(ctx, 12.5f, false, soft(text));
        Paint bar = new Paint(Paint.ANTI_ALIAS_FLAG);
        float lh = (t.getFontMetrics().descent - t.getFontMetrics().ascent) + 6 * d;
        int n = evs == null ? 0 : evs.length(), shown = 0;
        for (int i = 0; i < n && shown < maxN; i++) {
            if (y + lh > maxY + 1) break;
            if (shown == maxN - 1 && n - i > 1 && y + 2 * lh > maxY + 1) break;
            JSONObject e = evs.optJSONObject(i);
            float cy = y + lh / 2f, base = cy - (t.getFontMetrics().ascent + t.getFontMetrics().descent) / 2f;
            bar.setColor(hex(e.optString("c"), 0xFF3A8A4C));
            cv.drawRoundRect(new RectF(x, cy - 7 * d, x + 3 * d, cy + 7 * d), 1.5f * d, 1.5f * d, bar);
            float tx = x + 9 * d;
            String h = e.optBoolean("a") ? "종일" : e.optString("h");
            cv.drawText(h, tx, base, tm);
            tx += tm.measureText("00:00") + 7 * d;
            cv.drawText(fit(t, e.optString("t"), x + w - tx), tx, base, t);
            y += lh; shown++;
        }
        android.text.TextPaint pm = p(ctx, 12f, false, muted);
        float base2 = y + lh / 2f - (pm.getFontMetrics().ascent + pm.getFontMetrics().descent) / 2f;
        if (n > shown && y + lh * 0.8f <= maxY + 1) { cv.drawText("+" + (n - shown) + "개 더", x + 9 * d, base2, pm); y += lh; }
        else if (n == 0 && y + lh * 0.8f <= maxY + 1) { cv.drawText("일정 없음", x, base2, pm); y += lh; }
        return y;
    }
    /** 시간·머리글: 본문 글씨를 조금만 흐리게 (잘 보이게) */
    static int soft(int text) { return (text & 0x00FFFFFF) | 0xC0000000; }
    /** 일정 한 줄 그림 (목록용) */
    static Bitmap evRow(Context ctx, JSONObject e, int w, int text) {
        float d = dp(ctx);
        android.text.TextPaint t = p(ctx, 14f, true, text), tm = p(ctx, 12.5f, false, soft(text));
        int lh = Math.round((t.getFontMetrics().descent - t.getFontMetrics().ascent) + 6 * d);
        Bitmap b = bmp(ctx, Math.max(1, w), lh); Canvas cv = new Canvas(b);
        Paint bar = new Paint(Paint.ANTI_ALIAS_FLAG); bar.setColor(hex(e.optString("c"), 0xFF3A8A4C));
        float cy = lh / 2f, base = cy - (t.getFontMetrics().ascent + t.getFontMetrics().descent) / 2f;
        cv.drawRoundRect(new RectF(0, cy - 7 * d, 3 * d, cy + 7 * d), 1.5f * d, 1.5f * d, bar);
        float tx = 9 * d;
        cv.drawText(e.optBoolean("a") ? "종일" : e.optString("h"), tx, base, tm);
        tx += tm.measureText("00:00") + 7 * d;
        cv.drawText(fit(t, e.optString("t"), w - tx), tx, base, t);
        return b;
    }
    /** 머리글 '오늘 2' */
    static Bitmap hdText(Context ctx, String label, String cnt, int text) {
        android.text.TextPaint a = p(ctx, 13f, true, text), b2 = p(ctx, 12.5f, false, soft(text));
        float d = dp(ctx), w = a.measureText(label) + (cnt.isEmpty() ? 0 : 5 * d + b2.measureText(cnt)) + 2;
        int h = Math.round(a.getFontMetrics().descent - a.getFontMetrics().ascent + 2);
        Bitmap bm = bmp(ctx, Math.round(w), h); Canvas cv = new Canvas(bm);
        cv.drawText(label, 0, -a.getFontMetrics().ascent, a);
        if (!cnt.isEmpty()) cv.drawText(cnt, a.measureText(label) + 5 * d, -a.getFontMetrics().ascent, b2);
        return bm;
    }
    /** 일정 4×1 목록 너비(px): {오늘, 내일} */
    static int[] calBarW(Context ctx, int id) {
        float d = dp(ctx);
        int[] s = size(ctx, id, 340, 90);
        int capDp = Math.max(64, Math.round(barRef(ctx, s[1]) * 0.85f));
        float inner = s[0] - 24 - 16 - 25;
        int cs = Math.min(capDp - 20, 58);
        return new int[]{Math.round((inner * 11f / 20f - cs - 12 - 26) * d), Math.round((inner * 9f / 20f) * d)};
    }
    static int barRef(Context ctx, int h) { return Math.max(h, ctx.getSharedPreferences(RoutineWidgetProvider.PREFS, Context.MODE_PRIVATE).getInt("capRefBar", 0)); }
    static String tomorrowKey() { Calendar n = Calendar.getInstance(); n.add(Calendar.DAY_OF_MONTH, 1); return String.format("%04d-%02d-%02d", n.get(Calendar.YEAR), n.get(Calendar.MONTH) + 1, n.get(Calendar.DAY_OF_MONTH)); }
    static RemoteViews calBar(Context ctx, int id, JSONObject c) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.widget_calbar);
        base(ctx, v, c, "full");
        int capDp = fit(ctx, v, id, "capRefBar", 0.85f, 64);
        int[] col = RoutineWidgetProvider.colors(ctx, c), a = acc(ctx, c, "cal");
        float d = dp(ctx);
        int cs = Math.round(Math.min((capDp > 0 ? capDp : 76) - 20, 58) * d);
        v.setImageViewBitmap(R.id.calDate, dateCircle(ctx, cs, a[1], a[2], true));
        JSONObject cl = cal(ctx);
        boolean on = cl.optBoolean("on");
        JSONArray tA = cl.optJSONArray("today"), mA = cl.optJSONArray("tomorrow");
        v.setImageViewBitmap(R.id.calHdA, hdText(ctx, "오늘", on && tA != null ? String.valueOf(tA.length()) : "", col[1]));
        v.setImageViewBitmap(R.id.calHdB, hdText(ctx, "내일", on && mA != null ? String.valueOf(mA.length()) : "", col[1]));
        v.setInt(R.id.barDivider, "setColorFilter", (col[2] & 0x00FFFFFF) | 0x40000000);
        v.setInt(R.id.smallSync, "setColorFilter", col[2]);
        v.setOnClickPendingIntent(R.id.calMain, openCal(ctx, todayKey(), 12200 + id));
        v.setOnClickPendingIntent(R.id.smallSync, sync(ctx, id, 12400));
        int[] w = calBarW(ctx, id);
        android.text.TextPaint pm = p(ctx, 13f, false, soft(col[1]));
        if (!on || WidgetKit.PREVIEW) {
            v.setViewVisibility(R.id.calListA, View.GONE); v.setViewVisibility(R.id.calListB, View.GONE);
            if (!on) {
                v.setImageViewBitmap(R.id.calEmptyA, WidgetKit.txt(ctx, 13f, false, soft(col[1]), "캘린더를 연결하면 보여요", w[0]));
                v.setViewVisibility(R.id.calEmptyB, View.GONE);
            } else {
                v.setImageViewBitmap(R.id.calEmptyA, tA != null && tA.length() > 0 ? evRow(ctx, tA.optJSONObject(0), w[0], col[1]) : WidgetKit.txt(ctx, 13f, false, soft(col[1]), "일정 없음", w[0]));
                v.setImageViewBitmap(R.id.calEmptyB, mA != null && mA.length() > 0 ? evRow(ctx, mA.optJSONObject(0), w[1], col[1]) : WidgetKit.txt(ctx, 13f, false, soft(col[1]), "일정 없음", w[1]));
            }
            return v;
        }
        v.setImageViewBitmap(R.id.calEmptyA, WidgetKit.txt(ctx, 13f, false, soft(col[1]), "일정 없음", w[0]));
        v.setImageViewBitmap(R.id.calEmptyB, WidgetKit.txt(ctx, 13f, false, soft(col[1]), "일정 없음", w[1]));
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
        int[] lists = {R.id.calListA, R.id.calListB}, empties = {R.id.calEmptyA, R.id.calEmptyB};
        for (int k = 0; k < 2; k++) {
            Intent svc = new Intent(ctx, CalListService.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id).putExtra("which", k);
            svc.setData(Uri.parse("logonly://callist/" + id + "/" + k));
            v.setRemoteAdapter(lists[k], svc);
            v.setEmptyView(lists[k], empties[k]);
            Intent tap = new Intent(ctx, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            v.setPendingIntentTemplate(lists[k], PendingIntent.getActivity(ctx, 13500 + id * 2 + k, tap, fl));
        }
        return v;
    }
    /** 동그라미 날짜: 요일 · 일 (· 월) */
    static Bitmap dateCircle(Context ctx, int size, int bg, int fg, boolean month) {
        Bitmap b = bmp(ctx, size, size); Canvas cv = new Canvas(b);
        Paint pb = new Paint(Paint.ANTI_ALIAS_FLAG); pb.setColor(bg);
        cv.drawCircle(size / 2f, size / 2f, size / 2f, pb);
        float sc = size / (dp(ctx) * (month ? 60f : 44f));
        Calendar now = Calendar.getInstance();
        android.text.TextPaint a = p(ctx, (month ? 11f : 10.5f) * Math.min(1.2f, sc), false, fg), n = p(ctx, (month ? 19f : 16f) * Math.min(1.2f, sc), true, fg), m = p(ctx, 10.5f * Math.min(1.2f, sc), false, fg);
        a.setTextAlign(Paint.Align.CENTER); n.setTextAlign(Paint.Align.CENTER); m.setTextAlign(Paint.Align.CENTER);
        float ha = a.getFontMetrics().descent - a.getFontMetrics().ascent, hn = n.getFontMetrics().descent - n.getFontMetrics().ascent, hm = month ? m.getFontMetrics().descent - m.getFontMetrics().ascent : 0;
        float y = (size - (ha + hn + hm) * 0.92f) / 2f;
        cv.drawText(WK[now.get(Calendar.DAY_OF_WEEK) - 1], size / 2f, y - a.getFontMetrics().ascent, a); y += ha * 0.92f;
        cv.drawText(String.valueOf(now.get(Calendar.DAY_OF_MONTH)), size / 2f, y - n.getFontMetrics().ascent, n); y += hn * 0.92f;
        if (month) cv.drawText((now.get(Calendar.MONTH) + 1) + "월", size / 2f, y - m.getFontMetrics().ascent, m);
        return b;
    }
    /** 일정 2×2 (sq) · 4×1 (bar) — 그림 한 장 */
    static RemoteViews calImg(Context ctx, int id, JSONObject c, boolean bar) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.widget_calimg);
        if (!bar) c = noCapsule(c);
        base(ctx, v, c, bar ? "full" : "20");
        int capDp = bar ? fit(ctx, v, id, "capRefBar", 0.85f, 64) : fit(ctx, v, id, "capRefSq", 0.85f, 120);
        int[] col = RoutineWidgetProvider.colors(ctx, c), a = acc(ctx, c, "cal");
        float d = dp(ctx);
        int[] s = size(ctx, id, bar ? 340 : 170, bar ? 90 : 180);
        int W = Math.round(s[0] * d), H = Math.round((capDp > 0 ? capDp : (bar ? 76 : 160)) * d);
        Bitmap b = bmp(ctx, W, H); Canvas cv = new Canvas(b);
        JSONObject cl = cal(ctx);
        boolean on = cl.optBoolean("on");
        JSONArray tA = cl.optJSONArray("today"), mA = cl.optJSONArray("tomorrow");
        android.text.TextPaint hd = p(ctx, 12f, false, col[2]), off = p(ctx, 13f, false, col[2]);
        float hdH = hd.getFontMetrics().descent - hd.getFontMetrics().ascent;
        if (bar) {
            /* 동그라미 날짜 · 오늘 · 내일 (내일 칸은 루틴 4×1 오른쪽과 같은 너비) */
            float inner = W - 65 * d, rightW = inner * 9f / 20f, rightX = W - 16 * d - rightW, leftEnd = rightX - 25 * d;
            int cs = Math.min(Math.round(H - 18 * d), Math.round(62 * d));
            cv.drawBitmap(dateCircle(ctx, cs, a[1], a[2], true), 10 * d, (H - cs) / 2f, null);
            float tx = 10 * d + cs + 12 * d, top = 9 * d;
            cv.drawText("오늘", tx, top - hd.getFontMetrics().ascent, hd);
            float y0 = top + hdH + 1 * d;
            if (on) evRows(ctx, cv, tA, tx, y0, leftEnd - tx, H - 6 * d, col[1], col[2], 2);
            else cv.drawText("캘린더를 연결하면 보여요", tx, y0 - off.getFontMetrics().ascent + 4 * d, off);
            Paint ln = new Paint(); ln.setColor((col[2] & 0x00FFFFFF) | 0x33000000);
            cv.drawRect(leftEnd + 12 * d, H / 2f - 17 * d, leftEnd + 13 * d, H / 2f + 17 * d, ln);
            cv.drawText("내일", rightX, top - hd.getFontMetrics().ascent, hd);
            if (on) evRows(ctx, cv, mA, rightX, y0, rightW - 30 * d, H - 6 * d, col[1], col[2], 2);
        } else {
            /* 루틴 2×2와 같은 모양: 막대 + '오늘' 제목, 오늘 · 내일 일정, 오른쪽 아래 동그라미 날짜 */
            float px = 16 * d, top = 14 * d;
            Paint vb = new Paint(Paint.ANTI_ALIAS_FLAG); vb.setColor(a[0]);
            android.text.TextPaint tt = p(ctx, 14f, true, col[1]), tc = p(ctx, 13.5f, false, soft(col[1]));
            float th = tt.getFontMetrics().descent - tt.getFontMetrics().ascent, cy = top + th / 2f + 2 * d;
            cv.drawRoundRect(new RectF(px, cy - 7.5f * d, px + 4 * d, cy + 7.5f * d), 2 * d, 2 * d, vb);
            float base = cy - (tt.getFontMetrics().ascent + tt.getFontMetrics().descent) / 2f;
            cv.drawText("오늘", px + 10 * d, base, tt);
            if (on && tA != null) cv.drawText(String.valueOf(tA.length()), px + 10 * d + tt.measureText("오늘") + 6 * d, base, tc);
            int cs = Math.round(44 * d);
            float cxs = W - 12 * d - cs, cys = H - 10 * d - cs;
            cv.drawBitmap(dateCircle(ctx, cs, a[1], a[2], false), cxs, cys, null);
            float y = top + th + 10 * d, lw = W - px - 12 * d;
            if (!on) cv.drawText("캘린더를 연결하면 보여요", px, y - off.getFontMetrics().ascent, off);
            else {
                y = evRows(ctx, cv, tA, px, y, lw, H - 10 * d, col[1], col[2], 3);
                if (mA != null && mA.length() > 0 && y + th + 34 * d < H - 10 * d) {
                    y += 12 * d;
                    float cy2 = y + th / 2f + 2 * d, base2 = cy2 - (tt.getFontMetrics().ascent + tt.getFontMetrics().descent) / 2f;
                    cv.drawRoundRect(new RectF(px, cy2 - 7.5f * d, px + 4 * d, cy2 + 7.5f * d), 2 * d, 2 * d, vb);
                    cv.drawText("내일", px + 10 * d, base2, tt);
                    cv.drawText(String.valueOf(mA.length()), px + 10 * d + tt.measureText("내일") + 6 * d, base2, tc);
                    y += th + 10 * d;
                    evRows(ctx, cv, mA, px, y, cxs - px - 6 * d, H - 10 * d, col[1], col[2], 3);
                }
            }
        }
        v.setImageViewBitmap(R.id.calImg, b);
        v.setInt(R.id.smallSync, "setColorFilter", col[2]);
        v.setOnClickPendingIntent(R.id.calMain, openCal(ctx, todayKey(), (bar ? 12200 : 12300) + id));
        v.setOnClickPendingIntent(R.id.smallSync, sync(ctx, id, bar ? 12400 : 12500));
        return v;
    }

    /* ---------- 일정 4×5 달력 ---------- */
    static Calendar monthOf(JSONObject c) { Calendar m = Calendar.getInstance(); m.set(Calendar.DAY_OF_MONTH, 1); m.add(Calendar.MONTH, c.optInt("mOff", 0)); return m; }
    static final int HDR_DP = 72, GAP_DP = 2;
    static int monthCapDp(Context ctx, int id) {
        int[] s = size(ctx, id, 340, 420);
        SharedPreferences sp = ctx.getSharedPreferences(RoutineWidgetProvider.PREFS, Context.MODE_PRIVATE);
        int ref = sp.getInt("capRefMonth", 0);
        if (s[1] > ref && !WidgetKit.PREVIEW) { ref = s[1]; sp.edit().putInt("capRefMonth", ref).apply(); }
        ref = Math.max(ref, s[1]);
        return Math.min(s[1], Math.max(220, Math.round(ref * 0.94f)));
    }
    static float radiusPx(Context ctx, JSONObject c) {
        String r = c.optString("radius", "20"); float d = dp(ctx);
        try { return "full".equals(r) ? 26 * d : Integer.parseInt(r) * d; } catch (Exception e) { return 20 * d; }
    }
    static int alpha(JSONObject c, int plus) { return Math.round(Math.min(100, Math.max(10, c.optInt("opacity", 80) + plus)) * 2.55f); }
    /** 머리 색: {바탕, 글씨} — 테마색 */
    static int[] hdr(Context ctx, JSONObject c) {
        int[] t = acc(ctx, c, "rt");
        boolean dk = RoutineWidgetProvider.dark(ctx, c);
        return dk ? new int[]{t[1], t[2]} : new int[]{t[2], 0xFFFFFFFF};
    }
    static RemoteViews cal45(Context ctx, int id, JSONObject c) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.widget_cal45);
        WidgetKit.SYS_FONT = "system".equals(c.optString("face", "app"));
        int capDp = monthCapDp(ctx, id);
        int[] s = size(ctx, id, 340, 420);
        int pad = Math.max(0, (s[1] - capDp) / 2);
        float d = dp(ctx);
        v.setViewPadding(R.id.smallRoot, 0, Math.round(pad * d), 0, Math.round(pad * d));
        int[] h = hdr(ctx, c), a = acc(ctx, c, "cal");
        Calendar m = monthOf(c);
        int W = Math.round(s[0] * d), Hh = Math.round(HDR_DP * d);
        c = noCapsule(c);
        float r = radiusPx(ctx, c);
        /* 머리 바탕 (위쪽만 둥글게) */
        Bitmap hb = bmp(ctx, W, Hh); Canvas ch = new Canvas(hb);
        Paint ph = new Paint(Paint.ANTI_ALIAS_FLAG); ph.setColor(h[0]); ph.setAlpha(alpha(c, 15));
        android.graphics.Path path = new android.graphics.Path();
        path.addRoundRect(new RectF(0, 0, W, Hh), new float[]{r, r, r, r, 0, 0, 0, 0}, android.graphics.Path.Direction.CW);
        ch.drawPath(path, ph);
        v.setImageViewBitmap(R.id.calHdrBg, hb);
        /* 제목: 11월 2026 */
        android.text.TextPaint t1 = p(ctx, 21f, true, h[1]), t2 = p(ctx, 21f, false, h[1]);
        String mo = (m.get(Calendar.MONTH) + 1) + "월 ", yr = String.valueOf(m.get(Calendar.YEAR));
        int tw = Math.round(t1.measureText(mo) + t2.measureText(yr) + 2), th = Math.round(t1.getFontMetrics().descent - t1.getFontMetrics().ascent + 2);
        Bitmap tb = bmp(ctx, tw, th); Canvas ct = new Canvas(tb);
        ct.drawText(mo, 0, -t1.getFontMetrics().ascent, t1); ct.drawText(yr, t1.measureText(mo), -t1.getFontMetrics().ascent, t2);
        v.setImageViewBitmap(R.id.smallTitleImg, tb);
        v.setImageViewBitmap(R.id.calPrev, WidgetKit.txt(ctx, 22f, false, h[1], "‹", 0));
        v.setImageViewBitmap(R.id.calNext, WidgetKit.txt(ctx, 22f, false, h[1], "›", 0));
        v.setImageViewBitmap(R.id.calAdd, WidgetKit.txt(ctx, 24f, false, h[1], "+", 0));
        v.setInt(R.id.smallSync, "setColorFilter", h[1]);
        v.setInt(R.id.calGear, "setColorFilter", h[1]);
        /* 요일 줄 */
        int wh = Math.round((HDR_DP - 46) * d);
        Bitmap wk = bmp(ctx, W, wh); Canvas cw = new Canvas(wk);
        android.text.TextPaint pw = p(ctx, 13f, false, h[1]); pw.setAlpha(215);
        float cellW = (W - 6 * GAP_DP * d) / 7f;
        for (int i = 0; i < 7; i++) cw.drawText(WK[i], i * (cellW + GAP_DP * d) + 6 * d, wh / 2f - (pw.getFontMetrics().ascent + pw.getFontMetrics().descent) / 2f - 2 * d, pw);
        v.setImageViewBitmap(R.id.calWeek, wk);
        v.setOnClickPendingIntent(R.id.calPrev, nav(ctx, id, -1));
        v.setOnClickPendingIntent(R.id.calNext, nav(ctx, id, 1));
        v.setOnClickPendingIntent(R.id.calAdd, wq(ctx, "__ev", 12600 + id));
        v.setOnClickPendingIntent(R.id.smallSync, sync(ctx, id, 12700));
        Intent cfg = new Intent(ctx, WidgetConfigActivity.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)
            .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK).setData(Uri.parse("logonly://calcfg/" + id));
        v.setOnClickPendingIntent(R.id.calGear, PendingIntent.getActivity(ctx, 13300 + id, cfg, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        if (WidgetKit.PREVIEW) { v.setViewVisibility(R.id.calGrid, View.GONE); return v; }
        Intent svc = new Intent(ctx, CalMonthService.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
        svc.setData(Uri.parse("logonly://calmonth/" + id + "/" + c.optInt("mOff", 0)));
        v.setRemoteAdapter(R.id.calGrid, svc);
        Intent tap = new Intent(ctx, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
        v.setPendingIntentTemplate(R.id.calGrid, PendingIntent.getActivity(ctx, 12800 + id, tap, fl));
        return v;
    }
    static PendingIntent nav(Context ctx, int id, int delta) {
        Intent i = new Intent(ctx, CalMonthWidget.class).setAction(CalMonthWidget.ACTION_NAV)
            .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id).putExtra("d", delta);
        i.setData(Uri.parse("logonly://calnav/" + id + "/" + delta));
        return PendingIntent.getBroadcast(ctx, 12900 + id * 4 + (delta > 0 ? 1 : 0), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    /** 달력 칸 하나 — 칸마다 바탕 (칸 사이는 투명) · corner: 1 왼쪽 아래, 2 오른쪽 아래 */
    static Bitmap calCell(Context ctx, JSONObject c, int w, int h, int day, boolean inMonth, boolean today, JSONArray evs, int corner) {
        float d = dp(ctx);
        boolean dk = RoutineWidgetProvider.dark(ctx, c);
        int[] col = RoutineWidgetProvider.colors(ctx, c), t = acc(ctx, c, "rt");
        Bitmap b = bmp(ctx, w, h); Canvas cv = new Canvas(b);
        Paint bg = new Paint(Paint.ANTI_ALIAS_FLAG);
        bg.setColor(today ? t[1] : (dk ? 0xFF1C2321 : 0xFFFFFFFF)); bg.setAlpha(alpha(c, today ? 12 : 0));
        float r = radiusPx(ctx, c);
        android.graphics.Path path = new android.graphics.Path();
        path.addRoundRect(new RectF(0, 0, w, h), new float[]{0, 0, 0, 0, corner == 2 ? r : 0, corner == 2 ? r : 0, corner == 1 ? r : 0, corner == 1 ? r : 0}, android.graphics.Path.Direction.CW);
        cv.drawPath(path, bg);
        if (day <= 0) return b;
        int text = col[1], muted = col[2];
        android.text.TextPaint pd = p(ctx, 15f, today, inMonth ? (today ? t[2] : text) : muted);
        if (!inMonth) pd.setAlpha(150);
        float y = 3 * d - pd.getFontMetrics().ascent;
        cv.drawText(String.valueOf(day), 5 * d, y, pd);
        y += pd.getFontMetrics().descent + 3 * d;
        if (evs == null) return b;
        android.text.TextPaint pe = p(ctx, 12.5f, false, text);
        float lh = pe.getFontMetrics().descent - pe.getFontMetrics().ascent + 3f * d;
        int n = evs.length(), shown = 0;
        for (int i = 0; i < n; i++) {
            boolean last = i == n - 1;
            if (y + lh > h - 2 * d || (!last && y + 2 * lh > h - 2 * d && n - i > 1)) break;
            JSONObject e = evs.optJSONObject(i);
            int ec = hex(e.optString("c"), 0xFF3A8A4C);
            if (e.optBoolean("a")) {
                Paint pb = new Paint(Paint.ANTI_ALIAS_FLAG); pb.setColor(ec);
                cv.drawRect(new RectF(0, y, w, y + lh - 1 * d), pb);
                pe.setColor(0xFFFFFFFF);
            } else pe.setColor(dk ? ec : darken(ec));
            cv.save(); cv.clipRect(0, y, w - 1 * d, y + lh);
            cv.drawText(e.optString("t"), 4 * d, y + (lh - 1 * d) / 2f - (pe.getFontMetrics().ascent + pe.getFontMetrics().descent) / 2f, pe);
            cv.restore();
            y += lh; shown++;
        }
        if (n > shown) { android.text.TextPaint pm = p(ctx, 11.5f, true, muted); pm.setTextAlign(Paint.Align.RIGHT); cv.drawText("+" + (n - shown), w - 5 * d, 3 * d - pm.getFontMetrics().ascent, pm); }
        return b;
    }
    /** 밝은 바탕에서 글씨로 쓸 수 있게 조금 진하게 */
    static int darken(int c) {
        float[] hsv = new float[3]; android.graphics.Color.colorToHSV(c, hsv);
        if (hsv[2] > 0.62f) hsv[2] = 0.62f; if (hsv[1] < 0.35f && hsv[1] > 0.05f) hsv[1] = Math.min(1f, hsv[1] + 0.25f);
        return android.graphics.Color.HSVToColor(0xFF, hsv);
    }
}
