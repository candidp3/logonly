package com.odaylab.logonly;

import android.appwidget.AppWidgetManager;
import android.content.Context;

public class CalBarWidget extends WgBase {
    @Override int kind() { return WidgetKit.KIND_CAL_BAR; }
    @Override
    public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
        super.onUpdate(ctx, m, ids);
        if (ids.length > 0) { m.notifyAppWidgetViewDataChanged(ids, R.id.calListA); m.notifyAppWidgetViewDataChanged(ids, R.id.calListB); }
    }
}
