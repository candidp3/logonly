package com.odaylab.logonly;

import android.content.SharedPreferences;
import android.graphics.Typeface;
import android.graphics.Paint;
import android.graphics.Canvas;
import android.graphics.Bitmap;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

/** 위젯 4종이 함께 쓰는 것 (2026-11-24) */
public class WidgetKit {
    static final int KIND_TODAY = 0, KIND_SMALL = 1, KIND_ROUTINE_BAR = 2, KIND_PROJECT_BAR = 3, KIND_ROUTINE_SQ = 4, KIND_FTQL = 5, KIND_DC_BAR = 6, KIND_CAL_SMALL = 7, KIND_CAL_SQ = 8, KIND_CAL_BAR = 9, KIND_CAL_MONTH = 10;

    static int kindOf(Context ctx, int widgetId) {
        try {
            android.appwidget.AppWidgetProviderInfo info = AppWidgetManager.getInstance(ctx).getAppWidgetInfo(widgetId);
            String c = info == null ? "" : info.provider.getClassName();
            if (c.endsWith("RoutineSmallWidget")) return KIND_SMALL;
            if (c.endsWith("RoutineBarWidget")) return KIND_ROUTINE_BAR;
            if (c.endsWith("ProjectBarWidget")) return KIND_PROJECT_BAR;
            if (c.endsWith("RoutineSqWidget")) return KIND_ROUTINE_SQ;
            if (c.endsWith("FtQlWidget")) return KIND_FTQL;
            if (c.endsWith("DailyCareBarWidget")) return KIND_DC_BAR;
            if (c.endsWith("CalSmallWidget")) return KIND_CAL_SMALL;
            if (c.endsWith("CalSqWidget")) return KIND_CAL_SQ;
            if (c.endsWith("CalBarWidget")) return KIND_CAL_BAR;
            if (c.endsWith("CalMonthWidget")) return KIND_CAL_MONTH;
        } catch (Exception ignored) {}
        return KIND_TODAY;
    }
    static String kindName(int k) {
        if (k >= KIND_ROUTINE_SQ) return new String[]{"루틴 2×2", "프리타임 · 퀵로그 2×1", "데일리케어 4×1", "일정 2×1", "일정 2×2", "일정 4×1", "일정 달력 4×5"}[k - KIND_ROUTINE_SQ];
        return k == KIND_SMALL ? "루틴 2×1" : k == KIND_ROUTINE_BAR ? "루틴 4×1" : k == KIND_PROJECT_BAR ? "프로젝트 4×1" : "투데이 4×4";
    }

    /** 앱의 그 화면(루틴·FREE TIME·PROJECTS·QUICK LOG)으로 바로 열기 */
    static PendingIntent openScreen(Context ctx, String screen, int code) {
        Intent i = new Intent(ctx, MainActivity.class)
            .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP)
            .putExtra("widgetOpen", screen == null ? "" : "screen:" + screen);
        i.setData(Uri.parse("logonly://open/" + screen + "/" + code));
        return PendingIntent.getActivity(ctx, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    static PendingIntent openRoutine(Context ctx, String rid, int code) {
        Intent i = new Intent(ctx, MainActivity.class)
            .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP)
            .putExtra("widgetOpen", rid);
        i.setData(Uri.parse("logonly://routine/" + rid + "/" + code));
        return PendingIntent.getActivity(ctx, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    static PendingIntent openApp(Context ctx, int code) {
        Intent i = new Intent(ctx, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(ctx, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    /** 체크형 루틴 하나를 바로 체크 (시간·횟수형은 앱으로) */
    static PendingIntent tapItem(Context ctx, Class<?> cls, JSONObject it, int code) {
        if (!"check".equals(it.optString("kind", "check"))) return openRoutine(ctx, it.optString("id"), code);
        Intent i = new Intent(ctx, cls).setAction(RoutineWidgetProvider.ACTION_TAP)
            .putExtra("rid", it.optString("id")).putExtra("kind", "check");
        i.setData(Uri.parse("logonly://tap/" + it.optString("id") + "/" + code));
        return PendingIntent.getBroadcast(ctx, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    static PendingIntent settings(Context ctx, int widgetId) {
        Intent conf = new Intent(ctx, WidgetConfigActivity.class)
            .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId);
        conf.setData(Uri.parse("logonly://widget/" + widgetId));
        return PendingIntent.getActivity(ctx, 7800 + widgetId, conf, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void bg(Context ctx, RemoteViews v, JSONObject c) {
        int[] col = RoutineWidgetProvider.colors(ctx, c);
        int alpha = Math.max(0, Math.min(100, c.optInt("opacity", 100)));
        int bgc = col[0];
        if ("tint".equals(c.optString("tone"))) {
            boolean dk = RoutineWidgetProvider.dark(ctx, c);
            bgc = dk ? DailyCareBarService.mix(col[0], col[4], 0.16f) : DailyCareBarService.mix(0xFFFFFFFF, col[4], 0.10f);
        }
        v.setInt(R.id.widgetBgImg, "setColorFilter", bgc);
        v.setInt(R.id.widgetBgImg, "setImageAlpha", Math.round(alpha * 2.55f));
    }
    static int circleBg(Context ctx, JSONObject c) {
        return RoutineWidgetProvider.dark(ctx, c) ? R.drawable.widget_circle_dark : R.drawable.widget_circle_light;
    }
    static void navButton(Context ctx, RemoteViews v, int viewId, int icon, String screen, JSONObject c, int code) {
        int[] col = RoutineWidgetProvider.colors(ctx, c);
        v.setImageViewResource(viewId, icon);
        v.setInt(viewId, "setColorFilter", col[4]);
        v.setInt(viewId, "setBackgroundResource", circleBg(ctx, c));
        v.setOnClickPendingIntent(viewId, openScreen(ctx, screen, code));
    }
    static int iconOf(String screen) {
        if ("freetime".equals(screen)) return R.drawable.ic_w_timer;
        if ("project".equals(screen)) return R.drawable.ic_w_project;
        if ("quicklog".equals(screen)) return R.drawable.ic_w_pencil;
        return R.drawable.ic_w_routine;
    }

    /** 지금 시간대 정보: [제목, 완료/전체, 다음 할 항목(없으면 null)] */
    static Object[] now(Context ctx) {
        JSONObject d = RoutineWidgetProvider.data(ctx);
        if (!RoutineWidgetProvider.todayKey(ctx).equals(d.optString("date"))) return new Object[]{"오늘", "", null, false};
        JSONObject b = RoutineWidgetProvider.currentBlock(d);
        if (b == null) return new Object[]{"오늘", "", null, true};
        String m = RoutineWidgetProvider.nowMode, lb = b.optString("label");
        String title = "next".equals(m) ? "곧 " + lb : "late".equals(m) ? "하루 마무리" : "지금은 " + lb;
        JSONArray its = b.optJSONArray("items");
        int n = its == null ? 0 : its.length(), done = 0;
        JSONObject next = null;
        for (int i = 0; i < n; i++) { JSONObject it = its.optJSONObject(i); if (it.optBoolean("done")) done++; else if (next == null) next = it; }
        return new Object[]{title, n > 0 ? done + "/" + n : "", next, true};
    }

    static void refreshAll(Context ctx) {
        RoutineWidgetProvider.refresh(ctx);
        AppWidgetManager m = AppWidgetManager.getInstance(ctx);
        for (Class<?> cls : new Class<?>[]{RoutineSmallWidget.class, RoutineBarWidget.class, ProjectBarWidget.class, RoutineSqWidget.class, FtQlWidget.class, DailyCareBarWidget.class, CalSmallWidget.class, CalSqWidget.class, CalBarWidget.class, CalMonthWidget.class}) {
            int[] ids = m.getAppWidgetIds(new ComponentName(ctx, cls));
            if (ids == null) continue;
            for (int id : ids) m.updateAppWidget(id, buildSimple(ctx, id, RoutineWidgetProvider.cfg(ctx, id), kindOf(ctx, id)));
            if ((cls == RoutineBarWidget.class || cls == RoutineSqWidget.class) && ids.length > 0) m.notifyAppWidgetViewDataChanged(ids, R.id.barList);
            if (cls == DailyCareBarWidget.class && ids.length > 0) m.notifyAppWidgetViewDataChanged(ids, R.id.dcGrid);
            if (cls == CalMonthWidget.class && ids.length > 0) m.notifyAppWidgetViewDataChanged(ids, R.id.calGrid);
            if (cls == CalBarWidget.class && ids.length > 0) { m.notifyAppWidgetViewDataChanged(ids, R.id.calListA); m.notifyAppWidgetViewDataChanged(ids, R.id.calListB); }
        }
    }

    static void ts(RemoteViews v, int id, float sp) { v.setTextViewTextSize(id, TypedValue.COMPLEX_UNIT_SP, sp); }

    /** 2×1 · 4×1 위젯 */
    static RemoteViews buildSimple(Context ctx, int widgetId, JSONObject c, int kind) {
        int[] col = RoutineWidgetProvider.colors(ctx, c);
        float[] sz = RoutineWidgetProvider.sizes(c);
        if (kind == KIND_SMALL) return buildSmall(ctx, widgetId, c);
        if (kind == KIND_ROUTINE_BAR) return buildRoutine(ctx, widgetId, c, true);
        if (kind == KIND_ROUTINE_SQ) return buildRoutine(ctx, widgetId, c, true, true);
        if (kind == KIND_FTQL) return WidgetKit2.ftql(ctx, widgetId, c);
        if (kind == KIND_DC_BAR) return WidgetKit2.dcBar(ctx, widgetId, c);
        if (kind == KIND_CAL_SMALL) return WidgetKit2.cal21(ctx, widgetId, c);
        if (kind == KIND_CAL_SQ) return WidgetKit2.calImg(ctx, widgetId, c, false);
        if (kind == KIND_CAL_BAR) return WidgetKit2.calBar(ctx, widgetId, c);
        if (kind == KIND_CAL_MONTH) return WidgetKit2.cal45(ctx, widgetId, c);
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.widget_bar);
        bg(ctx, v, c);
        v.setTextColor(R.id.barTitle, col[2]);
        v.setTextColor(R.id.barText, col[1]);
        ts(v, R.id.barTitle, sz[1] - 1); ts(v, R.id.barText, sz[0] + 2);
        String[] nav;
        if (kind == KIND_PROJECT_BAR) {
            nav = new String[]{"routine", "freetime", "quicklog"};
            JSONObject d = RoutineWidgetProvider.data(ctx);
            JSONArray ps = d.optJSONArray("projects");
            int cnt = d.optInt("projectCount", ps == null ? 0 : ps.length());
            v.setViewVisibility(R.id.barCheck, View.GONE);
            v.setTextViewText(R.id.barTitle, cnt > 0 ? "PROJECTS · 진행 중 " + cnt : "PROJECTS");
            String main = "진행 중인 프로젝트가 없어요";
            if (ps != null && ps.length() > 0) {
                JSONObject p = ps.optJSONObject(0);
                String nx = p.optString("next");
                main = nx.isEmpty() ? p.optString("name") : (p.optString("due").isEmpty() ? "" : p.optString("due") + "  ") + nx;
            }
            v.setTextViewText(R.id.barText, main);
            v.setOnClickPendingIntent(R.id.barMain, openScreen(ctx, "project", 9300 + widgetId));
        } else {
            nav = new String[]{"freetime", "project", "quicklog"};
            Object[] n = now(ctx);
            v.setTextViewText(R.id.barTitle, (String) n[0] + (((String) n[1]).isEmpty() ? "" : "  ·  " + n[1]));
            JSONObject next = (JSONObject) n[2];
            if (next != null) {
                v.setViewVisibility(R.id.barCheck, View.VISIBLE);
                v.setImageViewResource(R.id.barCheck, R.drawable.widget_check_off);
                v.setInt(R.id.barCheck, "setColorFilter", col[3]);
                v.setTextViewText(R.id.barText, next.optString("name"));
                v.setOnClickPendingIntent(R.id.barMain, tapItem(ctx, RoutineBarWidget.class, next, 9400 + widgetId));
            } else {
                v.setViewVisibility(R.id.barCheck, View.GONE);
                v.setTextViewText(R.id.barText, !(Boolean) n[3] ? "앱을 한 번 열면 보여요" : ((String) n[1]).isEmpty() ? "이 시간대엔 할 일이 없어요" : "이 시간대는 다 했어요");
                v.setOnClickPendingIntent(R.id.barMain, openScreen(ctx, "routine", 9400 + widgetId));
            }
        }
        navButton(ctx, v, R.id.barB1, iconOf(nav[0]), nav[0], c, 9500 + widgetId * 4);
        navButton(ctx, v, R.id.barB2, iconOf(nav[1]), nav[1], c, 9501 + widgetId * 4);
        navButton(ctx, v, R.id.barB3, iconOf(nav[2]), nav[2], c, 9502 + widgetId * 4);
        return v;
    }


    /** 앱이 꺼진 채 위젯·기록창에서 타이머를 시작/종료했을 때 알림바도 맞춤 (앱이 켜져 있으면 앱이 직접 함) */
    static void syncTimerNoti(Context ctx, JSONObject before, JSONObject after) {
        try {
            JSONObject a = after == null ? null : after.optJSONObject("timer");
            JSONObject b = before == null ? null : before.optJSONObject("timer");
            boolean on = a != null && a.optLong("start") > 0, was = b != null && b.optLong("start") > 0;
            if (on) {
                if (was && b.optLong("start") == a.optLong("start")) return;
                MainActivity.showTimerNotification(ctx, "routine", a.optString("name", "타이머"), a.optLong("start"), "기록하기", "취소");
            } else if (was) {
                androidx.core.app.NotificationManagerCompat.from(ctx).cancel(TimerActionReceiver.notiIdOf("routine"));
            }
        } catch (Exception ignored) {}
    }
    /* ---------- 2×1 ROUTINE (2026-11-25) ---------- */
    static int hex(String h, int def) {
        try { if (h != null && h.startsWith("#") && h.length() == 7) return 0xFF000000 | Integer.parseInt(h.substring(1), 16); } catch (Exception ignored) {}
        return def;
    }
    /** {연한 테마색, 진한 테마색} */
    static int[] tint(Context ctx, JSONObject c) {
        boolean dk = RoutineWidgetProvider.dark(ctx, c);
        JSONObject d = RoutineWidgetProvider.data(ctx);
        return new int[]{
            dk ? WidgetKit2.softDark(RoutineWidgetProvider.colors(ctx, c)[4]) : hex(d.optString("tintL"), 0xFFE2F4EC),
            hex(d.optString(dk ? "accentDarkD" : "accentDarkL"), dk ? 0xFFBFE6D4 : 0xFF2F6B55)
        };
    }
    /** 위젯에서 바로: check(체크) · count(+1) · start(시작) · stop(종료) */
    static PendingIntent act(Context ctx, Class<?> cls, String kind, String rid, int code) {
        Intent i = new Intent(ctx, cls).setAction(RoutineWidgetProvider.ACTION_TAP)
            .putExtra("rid", rid).putExtra("kind", kind);
        i.setData(Uri.parse("logonly://act/" + kind + "/" + rid + "/" + code));
        return PendingIntent.getBroadcast(ctx, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    /** 홈 화면 위에 앱의 기록창 */
    static PendingIntent input(Context ctx, String rid, int code) {
        return PendingIntent.getActivity(ctx, code, WidgetInputActivity.intent(ctx, rid), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }


    /* ---- 위젯 글씨를 그림으로: 폰 글꼴 설정과 상관없이 앱 글씨체(Pretendard) 그대로, 설정 미리보기와 똑같이 ---- */
    private static Typeface TF_REG, TF_SEMI;
    /** 글씨체: false = 앱 글씨체(Pretendard), true = 폰 글꼴(설정에서 고른 글꼴) */
    static boolean SYS_FONT = false;
    static Typeface tf(Context ctx, boolean semi) {
        if (SYS_FONT) {
            if (android.os.Build.VERSION.SDK_INT >= 28) return Typeface.create(Typeface.DEFAULT, semi ? 600 : 400, false);
            return semi ? Typeface.DEFAULT_BOLD : Typeface.DEFAULT;
        }
        try {
            if (TF_REG == null) TF_REG = androidx.core.content.res.ResourcesCompat.getFont(ctx, R.font.pretendard_regular);
            if (TF_SEMI == null) TF_SEMI = androidx.core.content.res.ResourcesCompat.getFont(ctx, R.font.pretendard_semibold);
        } catch (Exception ignored) {}
        Typeface t = semi ? TF_SEMI : TF_REG;
        return t != null ? t : (semi ? Typeface.DEFAULT_BOLD : Typeface.DEFAULT);
    }
    static android.text.TextPaint paint(Context ctx, float sp, boolean semi, int color) {
        android.text.TextPaint p = new android.text.TextPaint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        p.setTypeface(tf(ctx, semi));
        p.setTextSize(android.util.TypedValue.applyDimension(android.util.TypedValue.COMPLEX_UNIT_SP, sp, ctx.getResources().getDisplayMetrics()));
        p.setColor(color);
        return p;
    }
    /** 한 줄 글씨 그림 (넘치면 …) */
    static Bitmap txt(Context ctx, float sp, boolean semi, int color, String s, int maxW) {
        android.text.TextPaint p = paint(ctx, sp, semi, color);
        if (s == null) s = "";
        if (maxW > 0) s = android.text.TextUtils.ellipsize(s, p, maxW, android.text.TextUtils.TruncateAt.END).toString();
        Paint.FontMetrics fm = p.getFontMetrics();
        int w = Math.max(1, (int) Math.ceil(p.measureText(s)) + 2), h = Math.max(1, (int) Math.ceil(fm.descent - fm.ascent));
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        b.setDensity(ctx.getResources().getDisplayMetrics().densityDpi);
        new Canvas(b).drawText(s, 0, -fm.ascent, p);
        return b;
    }
    /** 이름 + 작은 표시(예: 놓침) */
    static Bitmap txtTag(Context ctx, float sp, int color, String name, String tag, int tagColor, int maxW) {
        android.text.TextPaint a = paint(ctx, sp, false, color), c = paint(ctx, sp - 2.5f, false, tagColor);
        float gap = 6 * ctx.getResources().getDisplayMetrics().density, tw = c.measureText(tag);
        if (maxW > 0) name = android.text.TextUtils.ellipsize(name == null ? "" : name, a, Math.max(10, maxW - tw - gap), android.text.TextUtils.TruncateAt.END).toString();
        float nw = a.measureText(name);
        Paint.FontMetrics fa = a.getFontMetrics();
        int w = Math.max(1, (int) Math.ceil(nw + gap + tw) + 2), h = Math.max(1, (int) Math.ceil(fa.descent - fa.ascent));
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        b.setDensity(ctx.getResources().getDisplayMetrics().densityDpi);
        Canvas cv = new Canvas(b);
        cv.drawText(name, 0, -fa.ascent, a);
        cv.drawText(tag, nw + gap, -fa.ascent, c);
        return b;
    }
    /** 윗줄: 시간대(진하게) + 2/5(연하게) */
    static void title(Context ctx, RemoteViews v, String label, String count, int[] col, int maxW) {
        android.text.TextPaint a = paint(ctx, 14f, true, col[1]), c = paint(ctx, 13.5f, false, col[2]);
        float gap = count.isEmpty() ? 0 : 6 * ctx.getResources().getDisplayMetrics().density;
        float cw = count.isEmpty() ? 0 : c.measureText(count);
        if (maxW > 0) label = android.text.TextUtils.ellipsize(label == null ? "" : label, a, Math.max(10, maxW - cw - gap), android.text.TextUtils.TruncateAt.END).toString();
        float lw = a.measureText(label);
        Paint.FontMetrics fa = a.getFontMetrics(), fc = c.getFontMetrics();
        float asc = Math.max(-fa.ascent, -fc.ascent), desc = Math.max(fa.descent, fc.descent);
        int w = Math.max(1, (int) Math.ceil(lw + gap + cw) + 2), h = Math.max(1, (int) Math.ceil(asc + desc));
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        b.setDensity(ctx.getResources().getDisplayMetrics().densityDpi);
        Canvas cv = new Canvas(b);
        cv.drawText(label, 0, asc, a);
        if (!count.isEmpty()) cv.drawText(count, lw + gap, asc, c);
        v.setImageViewBitmap(R.id.smallTitleImg, b);
    }
    static void btnText(Context ctx, RemoteViews v, String s, int color) {
        v.setViewVisibility(R.id.smallBtnTextImg, View.VISIBLE);
        v.setImageViewBitmap(R.id.smallBtnTextImg, txt(ctx, 14f, true, color, s, 0));
    }
    /** 이름이 들어갈 수 있는 너비(px): 위젯 너비 − 왼쪽 여백 − 버튼 */
    static int textW(Context ctx, int widgetId) {
        int wDp = 0;
        try {
            android.os.Bundle op = android.appwidget.AppWidgetManager.getInstance(ctx).getAppWidgetOptions(widgetId);
            if (op != null) wDp = op.getInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
        } catch (Exception ignored) {}
        if (wDp <= 0) wDp = 240;
        return Math.round((wDp - 24 - 12 - 48 - 6 - 4) * ctx.getResources().getDisplayMetrics().density);
    }
    /** 모서리 둥글기 */
    static int cornerRes(JSONObject c) {
        switch (c.optString("radius", "full")) {
            case "0": return R.drawable.widget_r0;
            case "6": return R.drawable.widget_r6;
            case "12": return R.drawable.widget_r12;
            case "20": return R.drawable.widget_r20;
            default: return R.drawable.widget_capsule;
        }
    }


    /** 4×1: 왼쪽(다음 루틴) 글씨 너비 */
    static int leftW(Context ctx, int widgetId) {
        int wDp = widthDp(ctx, widgetId, 330);
        float left = (wDp - 24 - 16 - 25) * 11f / 20f;
        return Math.round((left - 48 - 6 - 4) * ctx.getResources().getDisplayMetrics().density);
    }
    /** 4×1: 오른쪽 목록 글씨 너비 */
    static int listW(Context ctx, int widgetId) {
        int wDp = widthDp(ctx, widgetId, 330);
        if (!PREVIEW && kindOf(ctx, widgetId) == KIND_ROUTINE_SQ || PREVIEW && PREVIEW_SQ) return Math.round((wDp - 28 - 22 - 2) * ctx.getResources().getDisplayMetrics().density);
        float right = (wDp - 24 - 16 - 25) * 9f / 20f;
        return Math.round((right - 22 - 2) * ctx.getResources().getDisplayMetrics().density);
    }
    static int widthDp(Context ctx, int widgetId, int def) {
        if (PREVIEW && PREVIEW_W_DP > 0) return PREVIEW_W_DP;
        int wDp = 0;
        try {
            android.os.Bundle op = AppWidgetManager.getInstance(ctx).getAppWidgetOptions(widgetId);
            if (op != null) wDp = op.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
        } catch (Exception ignored) {}
        return wDp > 0 ? wDp : def;
    }

    /** 미리보기용: 남은 루틴 최대 3줄을 그림 한 장으로 */
    static Bitmap rowsBitmap(Context ctx, int widgetId, JSONObject c, int[] col) {
        float d = ctx.getResources().getDisplayMetrics().density;
        java.util.ArrayList<JSONObject> rows = RoutineBarService.rest(ctx);
        int n = Math.min(3, rows.size());
        int w = Math.max(1, listW(ctx, widgetId) + Math.round(22 * d));
        if (n == 0) return txt(ctx, 13.5f, false, col[2], "남은 루틴이 없어요", listW(ctx, widgetId));
        int rh = Math.round(28 * d);
        Bitmap b = Bitmap.createBitmap(w, rh * n, Bitmap.Config.ARGB_8888);
        b.setDensity(ctx.getResources().getDisplayMetrics().densityDpi);
        Canvas cv = new Canvas(b);
        int[] tn = tint(ctx, c);
        Paint ring = new Paint(Paint.ANTI_ALIAS_FLAG);
        for (int i = 0; i < n; i++) {
            JSONObject it = rows.get(i);
            boolean check = "check".equals(it.optString("kind", "check"));
            float cy = rh * i + rh / 2f, cx = 7 * d, r = 6.2f * d;
            if (check) { ring.setStyle(Paint.Style.STROKE); ring.setStrokeWidth(1.6f * d); ring.setColor(col[4]); }
            else { ring.setStyle(Paint.Style.FILL); ring.setColor((tn[1] & 0x00FFFFFF) | 0x96000000); }
            cv.drawCircle(cx, cy, r, ring);
            String name = it.optString("name");
            if ("count".equals(it.optString("kind")) && it.optInt("cnt") > 0) name = name + " · " + it.optInt("cnt") + it.optString("unit", "회");
            Bitmap t = txt(ctx, 14f, false, col[1], name, listW(ctx, widgetId));
            cv.drawBitmap(t, 22 * d, cy - t.getHeight() / 2f, null);
        }
        return b;
    }
    /** 4×1: 오른쪽 목록 연결 (누르면 체크 · 그 밖은 홈 화면 위 기록창) */
    /** 위젯 설정 미리보기에서 그릴 때 true (목록을 그림 한 장으로) */
    static boolean PREVIEW = false;
    static int PREVIEW_W_DP = 0;
    static boolean PREVIEW_SQ = false;
    static RemoteViews withList(Context ctx, RemoteViews v, int widgetId, JSONObject c, int[] col) {
        if (PREVIEW) {
            /* 미리보기: 실제 목록 대신 같은 모양의 그림 (설정 화면에서 목록 연결이 깨지지 않게) */
            v.setViewVisibility(R.id.barList, View.GONE);
            v.setViewVisibility(R.id.barEmpty, View.VISIBLE);
            v.setImageViewBitmap(R.id.barEmpty, rowsBitmap(ctx, widgetId, c, col));
            v.setInt(R.id.barDivider, "setColorFilter", (col[2] & 0x00FFFFFF) | 0x33000000);
            return v;
        }
        Intent svc = new Intent(ctx, RoutineBarService.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId);
        svc.setData(Uri.parse("logonly://bar/" + widgetId));
        v.setRemoteAdapter(R.id.barList, svc);
        v.setEmptyView(R.id.barList, R.id.barEmpty);
        v.setImageViewBitmap(R.id.barEmpty, txt(ctx, 13.5f, false, col[2], "남은 루틴이 없어요", listW(ctx, widgetId)));
        v.setInt(R.id.barDivider, "setColorFilter", (col[2] & 0x00FFFFFF) | 0x33000000);
        Intent tap = new Intent(ctx, WidgetInputActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
        v.setPendingIntentTemplate(R.id.barList, PendingIntent.getActivity(ctx, 7800 + widgetId, tap, fl));
        return v;
    }

    static RemoteViews buildSmall(Context ctx, int widgetId, JSONObject c) { return buildRoutine(ctx, widgetId, c, false); }

    /** 2×1 ROUTINE · 4×1 ROUTINE (wide: 오른쪽에 남은 루틴 목록) */
    static RemoteViews buildRoutine(Context ctx, int widgetId, JSONObject c, boolean wide) { return buildRoutine(ctx, widgetId, c, wide, false); }
    static RemoteViews buildRoutine(Context ctx, int widgetId, JSONObject c, boolean wide, boolean sq) {
        Class<?> rc = sq ? RoutineSqWidget.class : wide ? RoutineBarWidget.class : RoutineSmallWidget.class;
        int[] col = RoutineWidgetProvider.colors(ctx, c);
        int[] tn = tint(ctx, c);
        float big = "s".equals(c.optString("font", "m")) ? 17f : "l".equals(c.optString("font", "m")) ? 21f : 19f;
        SYS_FONT = "system".equals(c.optString("face", "app"));
        RemoteViews v = new RemoteViews(ctx.getPackageName(), sq ? R.layout.widget_routine22 : wide ? R.layout.widget_routine4 : R.layout.widget_small);
        bg(ctx, v, c);
        v.setImageViewResource(R.id.widgetBgImg, cornerRes(sq ? (!c.has("radius") ? WidgetKit2.withRadius(c, "20") : WidgetKit2.noCapsule(c)) : c));
        if (!RoutineWidgetProvider.dark(ctx, c)) v.setInt(R.id.widgetBgImg, "setColorFilter", 0xFFF4F6F9);
        /* 투명도: 따로 정하지 않았으면 80% 진하기(살짝 비침) */
        if (!c.has("opacity")) v.setInt(R.id.widgetBgImg, "setImageAlpha", Math.round(80 * 2.55f));
        /* 세로 크기: 삼성 기본 위젯처럼 칸 높이의 약 68%만 쓰고 위아래는 비움 */
        try {
            android.os.Bundle op = android.appwidget.AppWidgetManager.getInstance(ctx).getAppWidgetOptions(widgetId);
            int hDp = op == null ? 0 : op.getInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
            if (hDp > 0) {
                /* 캡슐 높이 고정: 2×1은 칸의 70%, 4×1은 73% — 홈 화면 배열(4×5 → 4×6 등)을 바꿔도 같은 크기
                   기준 칸 높이는 지금까지 본 가장 큰 칸 높이로 한 번 정해 두고 계속 씀 */
                SharedPreferences sp = ctx.getSharedPreferences(RoutineWidgetProvider.PREFS, Context.MODE_PRIVATE);
                String rk = sq ? "capRefSq" : wide ? "capRefBar" : "capRefSmall";
                int ref = sp.getInt(rk, 0);
                if (hDp > ref) { ref = hDp; sp.edit().putInt(rk, ref).apply(); }
                int capDp = Math.min(hDp, Math.max(52, Math.round(ref * (sq ? 0.85f : wide ? 0.85f : 0.75f))));
                int padDp = Math.max(0, (hDp - capDp) / 2);
                int px = Math.round(padDp * ctx.getResources().getDisplayMetrics().density);
                v.setViewPadding(R.id.smallRoot, 0, px, 0, px);
            }
        } catch (Exception ignored) {}
        JSONObject d = RoutineWidgetProvider.data(ctx);
        boolean fresh = RoutineWidgetProvider.todayKey(ctx).equals(d.optString("date"));
        v.setInt(R.id.smallBar, "setColorFilter", col[4]);
        v.setTextColor(R.id.smallChrono, col[1]);
        v.setViewVisibility(R.id.smallChrono, View.GONE);
        v.setViewVisibility(R.id.smallNameImg, View.VISIBLE);
        v.setViewVisibility(R.id.smallBtnIc, View.GONE);
        v.setViewVisibility(R.id.smallBtnTextImg, View.GONE);
        int nameW = sq ? Math.round((widthDp(ctx, widgetId, 170) - 28 - 44 - 4) * ctx.getResources().getDisplayMetrics().density) : wide ? leftW(ctx, widgetId) : textW(ctx, widgetId);
        /* 윗줄(시간대 이름)을 누르면 새로고침: 앱의 최신 기록으로 위젯을 다시 그림 */
        v.setOnClickPendingIntent(R.id.smallTitleImg, input(ctx, "__sync", (wide ? 9700 : 9100) + widgetId));
        /* 동기화 버튼 */
        v.setInt(R.id.smallSync, "setColorFilter", col[2]);
        v.setOnClickPendingIntent(R.id.smallSync, input(ctx, "__sync", (wide ? 9750 : 9150) + widgetId));
        int code = (wide ? 9600 : 9000) + widgetId * 8;

        /* 1) 타이머가 돌아가는 중: 연한 테마색 바탕 · 흐르는 시간 · 종료 */
        JSONObject tm = d.optJSONObject("timer");
        if (tm != null && tm.optLong("start") > 0) {
            v.setInt(R.id.widgetBgImg, "setColorFilter", tn[0]);
            title(ctx, v, tm.optString("name", "타이머"), "", col, nameW);
            v.setViewVisibility(R.id.smallNameImg, View.GONE);
            v.setViewVisibility(R.id.smallChrono, View.VISIBLE);
            ts(v, R.id.smallChrono, big + 1);
            long base = android.os.SystemClock.elapsedRealtime() - Math.max(0, System.currentTimeMillis() - tm.optLong("start"));
            v.setChronometer(R.id.smallChrono, base, null, true);
            v.setImageViewResource(R.id.smallBtnBg, R.drawable.widget_dot_fill);
            v.setInt(R.id.smallBtnBg, "setColorFilter", col[4]);
            btnText(ctx, v, "종료", RoutineWidgetProvider.dark(ctx, c) ? 0xFF14201B : 0xFFFFFFFF);
            v.setOnClickPendingIntent(R.id.smallBtn, act(ctx, rc, "stop", tm.optString("rid"), code));
            v.setOnClickPendingIntent(R.id.smallMain, openScreen(ctx, "today", code + 1));
            return wide ? withList(ctx, v, widgetId, c, col) : v;
        }

        JSONObject blk = fresh ? RoutineWidgetProvider.currentBlock(d) : null;
        JSONArray its = blk == null ? null : blk.optJSONArray("items");
        int n = its == null ? 0 : its.length(), done = 0;
        JSONObject next = null;
        for (int i = 0; i < n; i++) { JSONObject it = its.optJSONObject(i); if (it.optBoolean("done")) done++; else if (next == null) next = it; }
        title(ctx, v, !fresh ? "오늘" : blk == null ? "오늘" : blk.optString("label"), n > 0 ? done + "/" + n : "", col, nameW);

        /* 2) 다 했거나 할 게 없을 때: 잠깐 쉬어가요 */
        if (next == null) {
            v.setImageViewBitmap(R.id.smallNameImg, txt(ctx, big, true, col[1], !fresh ? "앱을 한 번 열어 주세요" : "잠깐 쉬어가요", nameW));
            v.setImageViewResource(R.id.smallBtnBg, R.drawable.widget_dot_fill);
            v.setInt(R.id.smallBtnBg, "setColorFilter", tn[0]);
            v.setViewVisibility(R.id.smallBtnIc, View.VISIBLE);
            v.setInt(R.id.smallBtnIc, "setColorFilter", tn[1]);
            PendingIntent op = openScreen(ctx, "today", code + 2);
            v.setOnClickPendingIntent(R.id.smallBtn, op);
            v.setOnClickPendingIntent(R.id.smallMain, op);
            return wide ? withList(ctx, v, widgetId, c, col) : v;
        }

        /* 3) 다음 할 루틴 */
        String kind = next.optString("kind", "check"), rid = next.optString("id"), name = next.optString("name");
        if ("count".equals(kind) && next.optInt("cnt") > 0) name = name + " · " + next.optInt("cnt") + next.optString("unit", "회");
        v.setImageViewBitmap(R.id.smallNameImg, txt(ctx, big, true, col[1], name, nameW));
        if ("check".equals(kind)) {
            v.setImageViewResource(R.id.smallBtnBg, R.drawable.widget_ring_big);
            v.setInt(R.id.smallBtnBg, "setColorFilter", col[4]);
            PendingIntent ck = act(ctx, rc, "check", rid, code + 3);
            v.setOnClickPendingIntent(R.id.smallBtn, ck);
            v.setOnClickPendingIntent(R.id.smallMain, openScreen(ctx, "today", code + 4));
        } else {
            v.setImageViewResource(R.id.smallBtnBg, R.drawable.widget_dot_fill);
            v.setInt(R.id.smallBtnBg, "setColorFilter", tn[0]);
            btnText(ctx, v, "count".equals(kind) ? "+1" : "time".equals(kind) ? "시작" : "기록", tn[1]);
            v.setOnClickPendingIntent(R.id.smallBtn,
                "app".equals(kind) ? openScreen(ctx, "today", code + 3)
                : "count".equals(kind) ? act(ctx, rc, "count", rid, code + 3)
                : "time".equals(kind) ? act(ctx, rc, "start", rid, code + 3)
                : input(ctx, rid, code + 3));
            v.setOnClickPendingIntent(R.id.smallMain, openScreen(ctx, "today", code + 4));
        }
        return wide ? withList(ctx, v, widgetId, c, col) : v;
    }
}
