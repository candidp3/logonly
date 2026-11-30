package com.odaylab.logonly;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.view.View;
import android.widget.RemoteViews;
import android.widget.RemoteViewsService;

import org.json.JSONArray;
import org.json.JSONObject;

/** 데일리케어 4×1: 항목 상자 (3개씩 보이고 위아래로 넘김) */
public class DailyCareBarService extends RemoteViewsService {
    @Override
    public RemoteViewsFactory onGetViewFactory(Intent intent) {
        return new F(getApplicationContext(), intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0));
    }
    static class F implements RemoteViewsFactory {
        final Context ctx; final int id;
        JSONArray rows = new JSONArray(); JSONObject cfg = new JSONObject();
        F(Context c, int i) { ctx = c; id = i; }
        void load() { cfg = RoutineWidgetProvider.cfg(ctx, id); JSONArray a = RoutineWidgetProvider.data(ctx).optJSONArray("dc"); rows = a == null ? new JSONArray() : a; }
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
            RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.widget_dc_item);
            JSONObject it = rows.optJSONObject(i);
            if (it == null) return v;
            boolean dk = RoutineWidgetProvider.dark(ctx, cfg);
            WidgetKit.SYS_FONT = "system".equals(cfg.optString("face", "app"));
            int[] s = WidgetKit2.dcBoxSize(ctx, id);
            v.setInt(R.id.dcBox, "setColorFilter", dk ? 0xFF2A322F : 0xFFFFFFFF);
            v.setInt(R.id.dcBox, "setImageAlpha", dk ? 255 : 235);
            v.setImageViewBitmap(R.id.dcImg, WidgetKit2.dcBox(ctx, it, s[0], s[1], dk));
            int fg = WidgetKit.hex(it.optString(dk ? "fgD" : "fg"), 0xFF3F9C7C), bg = WidgetKit.hex(it.optString(dk ? "bgD" : "bg"), 0xFFE8F3EE);
            String kind = it.optString("kind", "pop");
            JSONArray q = it.optJSONArray("q");
            int[][] b = {{R.id.dcB1, R.id.dcB1Bg, R.id.dcB1T}, {R.id.dcB2, R.id.dcB2Bg, R.id.dcB2T}};
            for (int k = 0; k < 2; k++) {
                boolean on = "add".equals(kind) && q != null && k < q.length();
                v.setViewVisibility(b[k][0], on ? View.VISIBLE : View.GONE);
                if (!on) continue;
                JSONObject qq = q.optJSONObject(k);
                v.setInt(b[k][1], "setColorFilter", bg);
                v.setImageViewBitmap(b[k][2], WidgetKit.txt(ctx, 11f, true, fg, qq.optString("l"), 0));
                Intent f = new Intent().putExtra("rid", it.optString("id")).putExtra("kind", "dcadd").putExtra("v", qq.optDouble("v", 1));
                v.setOnClickFillInIntent(b[k][0], f);
            }
            v.setOnClickFillInIntent(R.id.dcItem, new Intent().putExtra("rid", "__dc:" + it.optString("id")).putExtra("kind", "input"));
            return v;
        }
    }
}
