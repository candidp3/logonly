package com.odaylab.logonly;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import android.widget.RemoteViewsService;

import org.json.JSONArray;
import org.json.JSONObject;

/** 일정 4×1: 오늘(0) · 내일(1) 목록 */
public class CalListService extends RemoteViewsService {
    @Override
    public RemoteViewsFactory onGetViewFactory(Intent intent) {
        return new F(getApplicationContext(), intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0), intent.getIntExtra("which", 0));
    }
    static class F implements RemoteViewsFactory {
        final Context ctx; final int id, which;
        JSONArray rows = new JSONArray(); JSONObject cfg = new JSONObject();
        F(Context c, int i, int w) { ctx = c; id = i; which = w; }
        void load() { cfg = RoutineWidgetProvider.cfg(ctx, id); JSONArray a = WidgetKit2.cal(ctx).optJSONArray(which == 0 ? "today" : "tomorrow"); rows = a == null ? new JSONArray() : a; }
        @Override public void onCreate() { load(); }
        @Override public void onDataSetChanged() { load(); }
        @Override public void onDestroy() {}
        @Override public int getCount() { return rows.length(); }
        @Override public RemoteViews getLoadingView() { return null; }
        @Override public int getViewTypeCount() { return 1; }
        @Override public long getItemId(int i) { return i; }
        @Override public boolean hasStableIds() { return false; }
        @Override
        public RemoteViews getViewAt(int i) {
            RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.widget_cal_row);
            JSONObject e = rows.optJSONObject(i);
            if (e == null) return v;
            WidgetKit.SYS_FONT = "system".equals(cfg.optString("face", "app"));
            int[] col = RoutineWidgetProvider.colors(ctx, cfg);
            v.setImageViewBitmap(R.id.calRow, WidgetKit2.evRow(ctx, e, WidgetKit2.calBarW(ctx, id)[which], col[1]));
            v.setOnClickFillInIntent(R.id.calRow, new Intent().putExtra("widgetOpen", "screen:cal:" + (which == 0 ? WidgetKit2.todayKey() : WidgetKit2.tomorrowKey())));
            return v;
        }
    }
}
