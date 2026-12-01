package com.odaylab.logonly;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.content.res.ColorStateList;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.CompoundButton;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.RadioButton;
import android.widget.RadioGroup;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.Switch;
import android.widget.TextView;

import org.json.JSONObject;

/** 위젯 설정 (2026-11-24 v2): 위 미리보기 · 아래 카드로 묶은 설정 · 맨 아래 저장 */
public class WidgetConfigActivity extends Activity {
    private int widgetId = AppWidgetManager.INVALID_APPWIDGET_ID, kind = WidgetKit.KIND_TODAY;
    private JSONObject cfg = new JSONObject();
    private FrameLayout preview;
    private int cText, cMuted, cBg, cCard, cLine, cAcc;

    private int dp(float v) { return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics())); }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setResult(RESULT_CANCELED);
        Intent in = getIntent();
        if (in != null && in.getExtras() != null) widgetId = in.getExtras().getInt(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
        if (widgetId == AppWidgetManager.INVALID_APPWIDGET_ID) { finish(); return; }
        kind = WidgetKit.kindOf(this, widgetId);
        cfg = RoutineWidgetProvider.cfg(this, widgetId);
        cText = getResources().getColor(R.color.widgetText, null);
        cMuted = getResources().getColor(R.color.widgetMuted, null);
        cBg = getResources().getColor(R.color.appBg, null);
        cCard = getResources().getColor(R.color.widgetBg, null);
        cLine = getResources().getColor(R.color.widgetLine, null);
        cAcc = getResources().getColor(R.color.widgetAccent, null);
        getWindow().setStatusBarColor(cBg);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(cBg);
        root.setFitsSystemWindows(true);

        /* 머리: 닫기 · 제목 · 위젯 종류 */
        LinearLayout head = new LinearLayout(this);
        head.setOrientation(LinearLayout.HORIZONTAL);
        head.setGravity(Gravity.CENTER_VERTICAL);
        head.setPadding(dp(8), dp(10), dp(20), dp(6));
        TextView close = new TextView(this);
        close.setText("✕");
        close.setTextSize(18);
        close.setTextColor(cMuted);
        close.setGravity(Gravity.CENTER);
        close.setOnClickListener(v -> finish());
        head.addView(close, new LinearLayout.LayoutParams(dp(44), dp(44)));
        LinearLayout tt = new LinearLayout(this);
        tt.setOrientation(LinearLayout.VERTICAL);
        TextView title = new TextView(this);
        title.setText("위젯 설정");
        title.setTextColor(cText);
        title.setTextSize(18);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        TextView sub = new TextView(this);
        sub.setText(WidgetKit.kindName(kind));
        sub.setTextColor(cMuted);
        sub.setTextSize(12.5f);
        tt.addView(title); tt.addView(sub);
        head.addView(tt, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        root.addView(head);

        ScrollView sc = new ScrollView(this);
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(16), dp(4), dp(16), dp(16));
        sc.addView(box);
        root.addView(sc, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1));

        /* 미리보기: 둥근 배경화면 위에 */
        FrameLayout stage = new FrameLayout(this);
        GradientDrawable sg = new GradientDrawable(GradientDrawable.Orientation.TL_BR, new int[]{0xFF8FB8D8, 0xFFC7B3E0, 0xFFF2B8A6});
        sg.setCornerRadius(dp(22));
        stage.setBackground(sg);
        stage.setClipToOutline(true);
        final boolean twoCol = kind == WidgetKit.KIND_SMALL || kind == WidgetKit.KIND_FTQL || kind == WidgetKit.KIND_CAL_SMALL || kind == WidgetKit.KIND_ROUTINE_SQ || kind == WidgetKit.KIND_CAL_SQ;
        final boolean square = kind == WidgetKit.KIND_ROUTINE_SQ || kind == WidgetKit.KIND_CAL_SQ;
        int ph = kind == WidgetKit.KIND_TODAY ? 360 : kind == WidgetKit.KIND_CAL_MONTH ? 420 : square ? 180 : twoCol ? 96 : 84;
        stage.setPadding(dp(18), dp(kind == WidgetKit.KIND_TODAY ? 18 : 28), dp(18), dp(kind == WidgetKit.KIND_TODAY ? 18 : 28));
        preview = new FrameLayout(this);
        int pw = twoCol ? dp(square ? 180 : 240) : ViewGroup.LayoutParams.MATCH_PARENT;
        if (kind != WidgetKit.KIND_TODAY && kind != WidgetKit.KIND_PROJECT_BAR) {
            /* 미리보기를 실제 위젯 칸 크기와 같게 */
            try {
                android.os.Bundle op = android.appwidget.AppWidgetManager.getInstance(this).getAppWidgetOptions(widgetId);
                int hh = op.getInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0), ww = op.getInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
                if (hh > 0) ph = hh;
                if (ww > 0 && twoCol) pw = dp(ww); /* 4×1은 화면 너비에 맞춤 (넘치면 양쪽이 잘려서) */
            } catch (Exception ignored) {}
        }
        FrameLayout.LayoutParams plp = new FrameLayout.LayoutParams(pw, dp(ph));
        plp.gravity = Gravity.CENTER;
        stage.addView(preview, plp);
        box.addView(stage, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        TextView ph2 = new TextView(this);
        ph2.setText("미리보기 · 고르는 대로 바로 바뀌어요");
        ph2.setTextColor(cMuted);
        ph2.setTextSize(12);
        ph2.setGravity(Gravity.CENTER);
        ph2.setPadding(0, dp(8), 0, dp(4));
        box.addView(ph2);

        /* 카드 1: 보이는 내용 (투데이만) */
        if (kind == WidgetKit.KIND_TODAY) {
            LinearLayout c1 = card(box, "보이는 내용");
            c1.addView(chips("scope", new String[]{"now", "all"}, new String[]{"지금 시간대", "오늘 전체"}, "now"));
            Switch sw = new Switch(this);
            sw.setText("다 한 항목 숨기기");
            sw.setTextColor(cText);
            sw.setTextSize(15);
            sw.setPadding(0, dp(14), 0, dp(2));
            sw.setChecked(cfg.optBoolean("hideDone", false));
            try { sw.setThumbTintList(new ColorStateList(new int[][]{{android.R.attr.state_checked}, {}}, new int[]{cAcc, 0xFFFFFFFF})); } catch (Exception ignored) {}
            sw.setOnCheckedChangeListener((CompoundButton v, boolean on) -> { put("hideDone", on); render(); });
            c1.addView(sw);
        }

        /* 데일리케어 4×1: 보일 항목 고르기 (아무것도 안 고르면 전부) */
        if (kind == WidgetKit.KIND_DC_BAR) {
            LinearLayout c1 = card(box, "보일 항목");
            org.json.JSONArray dc = RoutineWidgetProvider.data(this).optJSONArray("dc");
            final java.util.List<String> sel = new java.util.ArrayList<>();
            org.json.JSONArray cur = cfg.optJSONArray("dcIds");
            if (cur != null) for (int i = 0; i < cur.length(); i++) sel.add(cur.optString(i));
            if (dc == null || dc.length() == 0) c1.addView(small("앱에서 데일리케어 항목을 먼저 만들어 주세요."));
            else for (int i = 0; i < dc.length(); i++) {
                org.json.JSONObject it = dc.optJSONObject(i); if (it == null) continue;
                final String id = it.optString("id");
                android.widget.CheckBox cb = new android.widget.CheckBox(this);
                cb.setText(it.optString("name"));
                cb.setTextColor(cText); cb.setTextSize(15);
                cb.setPadding(dp(4), dp(8), 0, dp(8));
                try { cb.setButtonTintList(ColorStateList.valueOf(cAcc)); } catch (Exception ignored) {}
                cb.setChecked(sel.isEmpty() || sel.contains(id));
                cb.setOnCheckedChangeListener((CompoundButton cbv, boolean on) -> {
                    if (sel.isEmpty()) for (int k = 0; k < dc.length(); k++) sel.add(dc.optJSONObject(k).optString("id"));
                    if (on && !sel.contains(id)) sel.add(id);
                    if (!on) sel.remove(id);
                    org.json.JSONArray a = new org.json.JSONArray();
                    for (int k = 0; k < dc.length(); k++) { String x = dc.optJSONObject(k).optString("id"); if (sel.contains(x)) a.put(x); }
                    put("dcIds", a.length() == dc.length() ? null : a);
                    render();
                });
                c1.addView(cb);
            }
        }

        /* 카드 2: 모양 */
        LinearLayout c2 = card(box, "모양");
        c2.addView(small("테마"));
        c2.addView(chips("theme", new String[]{"system", "light", "dark"}, new String[]{"폰 설정 따라", "밝게", "어둡게"}, "system"));
        if (kind != WidgetKit.KIND_TODAY && kind != WidgetKit.KIND_PROJECT_BAR) {
            c2.addView(small("바탕색"));
            c2.addView(chips("tone", new String[]{"plain", "tint"}, new String[]{"기본", "테마색 연하게"}, "plain"));
        }
        c2.addView(small("글씨 크기"));
        c2.addView(chips("font", new String[]{"s", "m", "l"}, new String[]{"작게", "보통", "크게"}, "m"));
        final boolean capsule = kind != WidgetKit.KIND_TODAY && kind != WidgetKit.KIND_PROJECT_BAR;
        final int opDef = capsule ? 80 : 100;
        final TextView opLabel = small("배경 진하기 · " + cfg.optInt("opacity", opDef) + "%");
        c2.addView(opLabel);
        SeekBar sb = new SeekBar(this);
        sb.setMax(100);
        sb.setProgress(cfg.optInt("opacity", opDef));
        try { sb.setProgressTintList(ColorStateList.valueOf(cAcc)); sb.setThumbTintList(ColorStateList.valueOf(cAcc)); } catch (Exception ignored) {}
        sb.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override public void onProgressChanged(SeekBar s, int p, boolean u) { put("opacity", p); opLabel.setText("배경 진하기 · " + p + "%"); render(); }
            @Override public void onStartTrackingTouch(SeekBar s) {}
            @Override public void onStopTrackingTouch(SeekBar s) {}
        });
        c2.addView(sb);
        if (capsule) {
            c2.addView(small("글씨체"));
            c2.addView(chips("face", new String[]{"app", "system"}, new String[]{"앱 글씨체", "폰 글꼴"}, "app"));
            c2.addView(small("모서리"));
            boolean boxy = square || kind == WidgetKit.KIND_CAL_MONTH || kind == WidgetKit.KIND_DC_BAR;
            c2.addView(boxy ? chips("radius", new String[]{"0", "6", "12", "20"}, new String[]{"각지게", "살짝", "보통", "많이"}, "20")
                : chips("radius", new String[]{"0", "6", "12", "20", "full"}, new String[]{"각지게", "살짝", "보통", "많이", "캡슐"}, "full"));
        }

        TextView hint = new TextView(this);
        hint.setText(kind == WidgetKit.KIND_ROUTINE_SQ ? "버튼으로 바로 기록하고, 아래 목록은 밀어서 봐요."
            : kind == WidgetKit.KIND_FTQL ? "왼쪽은 FREE TIME 시작 · 종료, + 는 퀵로그 기록이에요."
            : kind == WidgetKit.KIND_DC_BAR ? "+ 버튼은 바로 더해지고, 상자를 누르면 기록창이 떠요. 위아래로 밀면 다음 항목이에요."
            : kind == WidgetKit.KIND_CAL_SMALL || kind == WidgetKit.KIND_CAL_SQ || kind == WidgetKit.KIND_CAL_BAR ? "누르면 앱 달력이 열려요."
            : kind == WidgetKit.KIND_CAL_MONTH ? "날짜를 누르면 그날 일정이, + 를 누르면 새 일정 창이 떠요."
            : kind == WidgetKit.KIND_ROUTINE_BAR
            ? "왼쪽 버튼으로 바로 기록해요. 오른쪽 목록은 밀어서 볼 수 있고, 체크 루틴은 누르면 바로 체크, 그 밖은 기록창이 떠요. 위젯을 누르면 TODAY가 열려요."
            : kind == WidgetKit.KIND_SMALL
            ? "오른쪽 버튼으로 바로 기록해요(체크 · +1 · 타이머 시작/종료). 루틴 이름이나 위젯을 누르면 TODAY가 열려요."
            : kind == WidgetKit.KIND_PROJECT_BAR
            ? "프로젝트를 누르면 PROJECTS가, 오른쪽 동그라미를 누르면 그 화면이 바로 열려요."
            : "체크만 하는 루틴은 위젯에서 바로 체크돼요. 시간·횟수를 남기는 루틴은 누르면 앱이 열려요.");
        hint.setTextColor(cMuted);
        hint.setTextSize(12.5f);
        hint.setLineSpacing(0, 1.2f);
        hint.setPadding(dp(4), dp(14), dp(4), 0);
        box.addView(hint);

        Button save = new Button(this);
        save.setText("저장");
        save.setTextColor(0xFFFFFFFF);
        save.setTextSize(16);
        save.setAllCaps(false);
        save.setStateListAnimator(null);
        save.setBackgroundResource(R.drawable.cfg_btn);
        save.setOnClickListener(v -> done());
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(50));
        lp.setMargins(dp(16), dp(6), dp(16), dp(14));
        root.addView(save, lp);

        setContentView(root);
        applyFont(root);
        render();
    }

    /** 설정 화면 글씨도 앱 글씨체로 */
    private void applyFont(View v) {
        if (android.os.Build.VERSION.SDK_INT < 26) return;
        try {
            Typeface reg = getResources().getFont(R.font.pretendard_regular), semi = getResources().getFont(R.font.pretendard_semibold);
            walk(v, reg, semi);
        } catch (Exception ignored) {}
    }
    private void walk(View v, Typeface reg, Typeface semi) {
        if (v == preview) return;
        if (v instanceof TextView) {
            TextView t = (TextView) v;
            boolean bold = t.getTypeface() != null && t.getTypeface().isBold();
            t.setTypeface(bold || t instanceof Button ? semi : reg);
        }
        if (v instanceof ViewGroup) { ViewGroup g = (ViewGroup) v; for (int i = 0; i < g.getChildCount(); i++) walk(g.getChildAt(i), reg, semi); }
    }

    private LinearLayout card(LinearLayout parent, String name) {
        TextView t = new TextView(this);
        t.setText(name);
        t.setTextColor(cMuted);
        t.setTextSize(12.5f);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setPadding(dp(6), dp(18), 0, dp(8));
        parent.addView(t);
        LinearLayout c = new LinearLayout(this);
        c.setOrientation(LinearLayout.VERTICAL);
        GradientDrawable g = new GradientDrawable();
        g.setColor(cCard);
        g.setCornerRadius(dp(18));
        g.setStroke(dp(1), cLine & 0x66FFFFFF);
        c.setBackground(g);
        c.setPadding(dp(16), dp(14), dp(16), dp(14));
        parent.addView(c, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        return c;
    }

    private TextView small(String s) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextColor(cMuted);
        t.setTextSize(13);
        t.setPadding(0, dp(12), 0, dp(8));
        return t;
    }

    private void put(String k, Object v) { try { cfg.put(k, v); } catch (Exception ignored) {} }

    private View chips(final String key, final String[] vals, String[] names, String def) {
        RadioGroup g = new RadioGroup(this);
        g.setOrientation(RadioGroup.HORIZONTAL);
        String cur = cfg.optString(key, def);
        for (int i = 0; i < vals.length; i++) {
            RadioButton r = new RadioButton(this);
            r.setId(View.generateViewId());
            r.setText(names[i]);
            r.setButtonDrawable(null);
            r.setBackgroundResource(R.drawable.cfg_chip);
            r.setTextColor(cText);
            r.setTextSize(14);
            r.setGravity(Gravity.CENTER);
            r.setPadding(dp(6), 0, dp(6), 0);
            RadioGroup.LayoutParams lp = new RadioGroup.LayoutParams(0, dp(40), 1);
            if (i > 0) lp.setMargins(dp(8), 0, 0, 0);
            g.addView(r, lp);
            final String val = vals[i];
            if (val.equals(cur)) r.setChecked(true);
            r.setOnCheckedChangeListener((CompoundButton b, boolean on) -> { if (on) { put(key, val); render(); } });
        }
        return g;
    }

    private void render() {
        try {
            preview.removeAllViews();
            WidgetKit.PREVIEW = true;
            float dd = getResources().getDisplayMetrics().density;
            int pwPx = preview.getWidth() > 0 ? preview.getWidth() : getResources().getDisplayMetrics().widthPixels - dp(76);
            WidgetKit.PREVIEW_W_DP = Math.round(pwPx / dd);
            WidgetKit.PREVIEW_SQ = kind == WidgetKit.KIND_ROUTINE_SQ;
            android.widget.RemoteViews rv = kind == WidgetKit.KIND_TODAY
                ? RoutineWidgetProvider.build(this, widgetId, cfg, true)
                : WidgetKit.buildSimple(this, widgetId, cfg, kind);
            WidgetKit.PREVIEW = false;
            preview.addView(rv.apply(this, preview));
        } catch (Exception ignored) { WidgetKit.PREVIEW = false; }
    }

    private void done() {
        RoutineWidgetProvider.saveCfg(this, widgetId, cfg);
        WidgetKit.refreshAll(this);
        setResult(RESULT_OK, new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId));
        finish();
    }
}
