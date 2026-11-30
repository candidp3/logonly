package com.odaylab.logonly;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import android.widget.RemoteViewsService;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

/** 일정 달력 4×5: 날짜 칸 (누르면 앱 달력의 그 날) */
public class CalMonthService extends RemoteViewsService {
    @Override
    public RemoteViewsFactory onGetViewFactory(Intent intent) {
        return new F(getApplicationContext(), intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0));
    }
    static class F implements RemoteViewsFactory {
        final Context ctx; final int id;
        JSONObject cfg = new JSONObject(), days = new JSONObject();
        Calendar first; int lead, cnt, weeks;
        F(Context c, int i) { ctx = c; id = i; }
        void load() {
            cfg = RoutineWidgetProvider.cfg(ctx, id);
            JSONObject cl = WidgetKit2.cal(ctx);
            days = cl.optJSONObject("days"); if (days == null) days = new JSONObject();
            first = WidgetKit2.monthOf(cfg);
            lead = first.get(Calendar.DAY_OF_WEEK) - 1;
            cnt = first.getActualMaximum(Calendar.DAY_OF_MONTH);
            weeks = (int) Math.ceil((lead + cnt) / 7.0);
        }
        @Override public void onCreate() { load(); }
        @Override public void onDataSetChanged() { load(); }
        @Override public void onDestroy() {}
        @Override public int getCount() { return weeks * 7; }
        @Override public RemoteViews getLoadingView() { return null; }
        @Override public int getViewTypeCount() { return 1; }
        @Override public long getItemId(int i) { return i; }
        @Override public boolean hasStableIds() { return false; }
        @Override
        public RemoteViews getViewAt(int i) {
            RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.widget_cal_cell);
            float d = WidgetKit2.dp(ctx);
            int[] s = WidgetKit2.size(ctx, id, 340, 420);
            int hDp = s[1];
            android.content.SharedPreferences sp = ctx.getSharedPreferences(RoutineWidgetProvider.PREFS, Context.MODE_PRIVATE);
            int ref = Math.max(sp.getInt("capRefMonth", 0), hDp);
            int capDp = Math.min(hDp, Math.max(200, Math.round(ref * 0.94f)));
            int w = Math.round((s[0] - 16) * d / 7f);
            int h = Math.max(Math.round(30 * d), Math.round((capDp - 10 - 8 - 34 - 20) * d / weeks));
            int[] col = RoutineWidgetProvider.colors(ctx, cfg), a = WidgetKit2.acc(ctx, cfg, "cal");
            WidgetKit.SYS_FONT = "system".equals(cfg.optString("face", "app"));
            Calendar c = (Calendar) first.clone();
            c.add(Calendar.DAY_OF_MONTH, i - lead);
            boolean in = i >= lead && i < lead + cnt;
            String key = String.format("%04d-%02d-%02d", c.get(Calendar.YEAR), c.get(Calendar.MONTH) + 1, c.get(Calendar.DAY_OF_MONTH));
            boolean today = key.equals(WidgetKit2.todayKey());
            JSONArray evs = days.optJSONArray(key);
            v.setImageViewBitmap(R.id.calCell, WidgetKit2.calCell(ctx, w, h, c.get(Calendar.DAY_OF_MONTH), in, today, evs, col, a));
            Intent f = new Intent().putExtra("widgetOpen", "screen:cal:" + key);
            v.setOnClickFillInIntent(R.id.calCell, f);
            return v;
        }
    }
}
