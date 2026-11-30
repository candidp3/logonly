package com.odaylab.logonly;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;

import org.json.JSONObject;

/** 일정 달력 4×5: ‹ › 로 달 넘김 */
public class CalMonthWidget extends WgBase {
    static final String ACTION_NAV = "com.odaylab.logonly.CAL_NAV";
    @Override int kind() { return WidgetKit.KIND_CAL_MONTH; }
    @Override int listId() { return R.id.calGrid; }
    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (ACTION_NAV.equals(intent.getAction())) {
            int id = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0);
            int dl = intent.getIntExtra("d", 0);
            try {
                JSONObject c = RoutineWidgetProvider.cfg(ctx, id);
                c.put("mOff", Math.max(-24, Math.min(24, c.optInt("mOff", 0) + dl)));
                RoutineWidgetProvider.saveCfg(ctx, id, c);
                AppWidgetManager m = AppWidgetManager.getInstance(ctx);
                m.updateAppWidget(id, WidgetKit.buildSimple(ctx, id, c, kind()));
                m.notifyAppWidgetViewDataChanged(new int[]{id}, R.id.calGrid);
            } catch (Exception ignored) {}
            return;
        }
        super.onReceive(ctx, intent);
    }
}
