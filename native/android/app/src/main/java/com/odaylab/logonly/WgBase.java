package com.odaylab.logonly;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;

/** 새 위젯들이 함께 쓰는 틀: 그리기는 WidgetKit.buildSimple(kind) */
public abstract class WgBase extends AppWidgetProvider {
    abstract int kind();
    int listId() { return 0; }
    @Override
    public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, WidgetKit.buildSimple(ctx, id, RoutineWidgetProvider.cfg(ctx, id), kind()));
        if (listId() != 0 && ids.length > 0) m.notifyAppWidgetViewDataChanged(ids, listId());
    }
    @Override
    public void onAppWidgetOptionsChanged(Context ctx, AppWidgetManager m, int id, android.os.Bundle o) {
        m.updateAppWidget(id, WidgetKit.buildSimple(ctx, id, RoutineWidgetProvider.cfg(ctx, id), kind()));
        if (listId() != 0) m.notifyAppWidgetViewDataChanged(new int[]{id}, listId());
    }
    @Override
    public void onReceive(Context ctx, Intent intent) {
        super.onReceive(ctx, intent);
        if (RoutineWidgetProvider.ACTION_TAP.equals(intent.getAction())) RoutineWidgetProvider.handleTap(ctx, intent);
    }
}
