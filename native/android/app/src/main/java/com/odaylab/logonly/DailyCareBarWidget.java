package com.odaylab.logonly;

public class DailyCareBarWidget extends WgBase {
    @Override int kind() { return WidgetKit.KIND_DC_BAR; }
    @Override int listId() { return R.id.dcGrid; }
}
