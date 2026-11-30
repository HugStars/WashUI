# WashUI 组件与布局清单

-   **统计**：57 个公开组件、6 个布局组件、4 个内部子组件
-   **状态**：稳定 / 需统一 / 需补文档 / 内部
-   **优先级**：P0 影响可用性，P1 影响一致性，P2 增强
-   **改造策略**：0.5.0 breaking，不保留旧别名；`name`、`nav`、`active`、`page-size-change` 等旧写法直接移除
-   **当前补丁**：0.5.1 修复校验、日期/颜色工具、类型导出与文档清理；本轮在 0.5.1 基础上补 P0 组件与交互修复

## 0. 本轮已完成（0.5.0）

-   选项统一 `value`：AppTabs、AppShell、AppNavMenu、AppDeskShell
-   AppChip `active` → `selected`
-   AppNumber → AppAnimatedNumber，增加 `live`
-   AppButton 移除 `variant="icon"`；AppIconButton 独立文档，增加 xs / lg 尺寸、line / frosted、active / loading 状态
-   AppCard `extra` → `actions`
-   AppListRow 增加 `href` / `to` / `linkComponent` / `external`
-   AppCheck / AppRadio 的 `size` → `checkSize`
-   AppCheckGroup / AppRadioGroup 增加 `label` / `hint` / `error` / `rule`，RadioGroup 增加方向键 roving tabindex
-   AppSwitch / AppStepper / AppSlider 增加 `hint` / `error` / `rule`
-   AppInput / AppTextarea 增加 `change`
-   AppPinInput `error` 支持字符串；格子改为正方形，增加 `width` / `fluid` 自适应与 `keyboard` 虚拟键盘选择，点击任意格聚焦第一个空位
-   AppPagination 删除 `page-size-change`
-   AppSelect 多选自动聚焦，AppPopover / AppCheckMenu 提供 `triggerProps`
-   AppColorPicker 色板支持方向键
-   AppTable 增加 `rowClickable`
-   AppEmpty 增加 `compact` / `minHeight`
-   AppUpload 增加重复文件过滤
-   PageHeader 无 Teleport 目标时原地渲染
-   AppSpinner 增加 `label` / `role="status"`
-   新增 `useReducedMotion`，替换组件内的 motion 快照
-   语义色 `_soft` / `_text`、尺寸、字号、间距 token 已补齐
-   DatePicker / TimePicker / DateTimePicker 显式 props 与类型；类型生成支持 `defineModel`

### 0.1 0.5.1 修复补丁

-   修复 DatePicker / ColorPicker 的 `rule` 校验、日期时区、HSL 百分号和时间边界。
-   修复 Badge readonly、Select 关闭校验、DateTimeField / ColorPicker `$attrs` 透传。
-   新增全局日期解析/周计算和颜色转换工具，并补充 `utils` 导出与文档。
-   优化 Table 固定列、Tabs 布局监听、SelectPanel resize、reduced-motion 单例。
-   类型生成只输出真实导出组件，修复 `loadingManager` 与 `router.navigate` 类型。

### 0.2 本轮新增与修复

-   新增 AppForm / AppFormItem：字段布局、统一提交、字段级规则、重置与清空校验。
-   新增 AppDivider、AppStack、AppGrid、AppRow、AppCol：基础布局原子与 24 栅格。
-   新增 AppDrawer、AppProgress、AppAvatar：侧滑面板、进度与头像展示。
-   新增 AppImagePreview：全屏图片浏览，支持缩放、拖动、切换与单列列表模式。
-   修复周选择跨年使用自然年导致的数据错误，新增 `getISOWeekYear`。
-   AppDrawer 打开动画改用非弹性曲线并补离场时长；AppFormItem 错误文案改为绝对定位，不再推挤同排字段。
-   AppChoiceList 单选补 roving tabindex 与方向键；RadioGroup 选中项禁用时转移 Tab stop。
-   AppDialog 页面锁支持动态插入节点，并与 AppDrawer 共享锁与模态栈。
-   AppAnimatedNumber 只在动画结束后播报最终值；AppChip 补 `disabled`。
-   AppInput 补 `showCount` / `maxlength`，AppTextarea 补 `clearable`。
-   Router loading 改为 pending 计数，重叠导航不会提前关闭。
-   修复根滚动条隐藏规则与媒体查询冲突，新增 `.wa_visually_hidden`。

## 1. 公开组件

### 1.1 基础展示

| 组件 | 状态 | 主要问题 |
| --- | --- | --- |
| AppButton | 需统一 | `variant="icon"` 与 AppIconButton 重叠；loading 依赖 `.wa_spinner` 类 |
| AppCard | 稳定 | 头部插槽为 `title` / `extra`，与 Panel/Dialog 的 `actions` 命名不完全一致 |
| AppChip | 稳定 | 已补 `disabled`；选中态使用 `selected` / `.on` |
| AppTag | 稳定 | 文档「默认等宽」错误；长文本插槽省略号能力有限 |
| AppBadge | 需统一 | `tone` 集合与其他组件不同；文档缺 `readonly`；`aria-label` 对文本值不准确 |
| AppStat | 稳定 | 功能基础，缺 `tone` / `trend` / `icon` |
| AppAnimatedNumber | 已修复 | 已改名并增加 `live`；文档强调只读，数字输入使用 AppStepper |
| AppEmpty | 稳定 | 支持 `compact` / `minHeight` |
| AppSkeleton | 稳定 | 缺 `circle` / `lines` / `animated`，但当前够用 |
| AppSpinner | 稳定 | 支持 `label` 与 `role="status"` |
| AppProgress | 稳定 | 条形/环形、语义色、标签与不确定进度 |
| AppHint | 稳定 | tone 已补 color-mix 兜底 |
| AppPanel | 稳定 | `variant` 与 tone 组合清晰 |
| AppCode | 稳定 | 依赖 `toast` 服务；高亮 HTML 已转义 |
| AppIcon | 稳定（风格例外） | 唯一 Options API 组件；morphicons 生命周期复杂 |
| AppList | 稳定 | 缺 `size` / `bordered` / `hoverable` |
| AppListRow | 稳定 | 支持 `href` / `to` / `linkComponent` / `external` 与 `selected` |
| AppThemeToggle | 稳定 | 依赖全局主题单例，符合定位 |
| AppAvatar | 稳定 | 图片失败回退、首字、尺寸、外形与状态点 |
| AppDivider | 稳定 | 横向/纵向、虚线、文案与收缩 |

### 1.2 表单

| 组件 | 状态 | 主要问题 |
| --- | --- | --- |
| AppInput | 稳定 | 支持 `change`、`showCount` / `maxlength`、清空与规则校验 |
| AppTextarea | 稳定 | 支持 `change`、`clearable`、`showCount`，与 Input 状态能力对齐 |
| AppForm | 稳定 | 统一提交、字段规则、重置与清空校验；跨字段/异步规则留待后续 |
| AppFormItem | 稳定 | 标签关联、必填标记、错误与提示、失焦/值变化校验 |
| AppSelect | 需统一 | 多选打开后焦点不进入面板；`aria-label` 覆盖当前值 |
| AppSelectPanel | 需补文档 | `autofocus` 未文档化；半公开内部组件 |
| AppCheck | 需统一 | `size` 是像素；`error/hint` 缺失（单选项定位） |
| AppCheckGroup | 需统一 | 缺 `label` / `hint` / `error` / `rule`；`size` 是像素 |
| AppCheckMenu | 需统一 | dialog 模式依赖 span click 冒泡；trigger 键盘依赖内部按钮 |
| AppCheckPanel | 需补文档 | 没有独立文档页/组件总览入口；内部核心 |
| AppChoiceList | 稳定 | 支持 `autofocus`、单选 roving tabindex 与方向键 |
| AppRadio | 需统一 | `size` 是像素；跨组件样式职责错位 |
| AppRadioGroup | 稳定 | 方向键 roving tabindex；选中项禁用时自动转移 Tab stop |
| AppRadioPanel | 需补文档 | 没有独立文档页/组件总览入口 |
| AppSwitch | 稳定 | 支持 `hint` / `error` / `rule`；只读场景使用 `disabled` |
| AppSlider | 稳定 | 支持 `hint` / `error` / `rule`；拖动期间缓存轨道位置 |
| AppStepper | 稳定 | 支持 `label` / `hint` / `error` / `rule` 与数值边界 |
| AppPinInput | 稳定 | `error` 同时接受布尔和字符串 |
| AppUpload | 需统一 | 已过滤重复文件；仍没有上传请求 / 进度 / 取消 |
| AppColorPicker | 稳定 | 色板支持方向键，规则校验与时间边界已修复 |
| AppDatePicker | 稳定 | 自绘日期面板，支持范围、快捷项与本地日期解析 |
| AppTimePicker | 稳定 | 自绘时间面板，支持范围、步长与边界 clamp |
| AppDateTimePicker | 稳定 | 日期与时间一体选择，支持快捷项与校验 |
| AppDateTimeField | 内部 | 被三个包装组件复用；`min/max` 注释与行为一致 |

### 1.3 浮层

| 组件 | 状态 | 主要问题 |
| --- | --- | --- |
| AppDialog | 稳定 | 焦点陷阱、Esc、焦点归还、滚动锁定；支持动态插入节点与 Drawer 共享锁 |
| AppDrawer | 稳定 | 四个方向、遮罩/Esc 关闭、焦点陷阱、共享页面锁 |
| AppImagePreview | 稳定 | 全屏浏览、滚轮/双指缩放、拖动、键盘切换、列表模式与 origin 回退 |
| AppPopover | 需统一 | 已提供 `triggerProps`；自定义 trigger 必须绑定点击与键盘属性 |
| AppTooltip | 稳定 | `aria-describedby` 已处理；触摸设备行为可再验证 |

### 1.4 数据

| 组件 | 状态 | 主要问题 |
| --- | --- | --- |
| AppTable | 需统一 | 行点击无键盘；固定表头双 table 结构复杂；移动端无卡片模式 |
| AppPagination | 稳定 | 统一 `update:modelValue` / `update:pageSize` / `change`；小屏可手动切换 `simple` |

### 1.5 导航

| 组件 | 状态 | 主要问题 |
| --- | --- | --- |
| AppTabs | 需统一 | 方向键完善；`items` 用 `name` 与 NavMenu 的 `value` 不统一 |
| AppNavMenu | 需统一 | `layoutKey` 未文档化；`value` 与其他导航组件不一致 |
| AppWindowControls | 需补文档 | 只在 DeskShellPage 示例中出现，无独立 API 表 |

## 2. 布局组件

| 组件 | 状态 | 主要问题 |
| --- | --- | --- |
| AppShell | 需统一 | `nav` 用 `name`；`active` 不支持 v-model；`loading` 是预留死 prop |
| AppDeskShell | 需统一 | 顶层 props 未文档化；config 结构复杂但功能完整 |
| AppRouteBar | 稳定 | 依赖 `routeLoading`，示例完整 |
| PageHeader | 需统一 | 无 Teleport 目标时静默不渲染，缺 fallback |
| PageBar | 稳定 | 有 inline fallback，adapter 完整 |
| PageTransition | 稳定 | 固定 out-in 过渡，够用 |
| AppStack | 稳定 | 一维 flex 排列，支持方向、间距、对齐与换行 |
| AppGrid | 稳定 | 固定列或 `min` 自适应网格 |
| AppRow / AppCol | 稳定 | 24 栅格，`sm` 控制窄屏列数 |

## 3. 内部子组件

| 组件 | 说明 |
| --- | --- |
| `components/table/TableHead.vue` | 表头、排序、全选，含 `aria-sort` |
| `components/table/TableBody.vue` | 表体、加载骨架、空状态、行/单元格事件 |
| `components/table/TableColgroup.vue` | 列宽与选择列 |
| `components/select/SelectOption.vue` | 下拉选项按钮，`role="option"` |

内部组件不加入公共导出，但样式和 aria 仍按公共标准要求。

## 4. 缺失组件

### P0：已完成

| 组件 | 分类 | 状态 |
| --- | --- | --- |
| AppForm / AppFormItem | 表单 | 已新增，文档见 FormPage |
| AppDivider | 布局 | 已新增，文档见 DividerPage |
| AppStack / AppGrid / AppRow / AppCol | 布局 | 已新增，文档见 LayoutAtomsPage |
| AppDrawer | 浮层 | 已新增，文档见 DrawerPage |
| AppImagePreview | 浮层 | 已新增，文档见 ImagePreviewPage |
| AppProgress | 反馈 | 已新增，文档见 ProgressPage |
| AppAvatar | 展示 | 已新增，文档见 AvatarPage |

### P1：常见业务

| 组件 | 分类 | 理由 |
| --- | --- | --- |
| AppDropdown / AppMenu | 导航 | Popover + List 可拼，但缺键盘、子菜单、危险项 |
| AppBreadcrumb | 导航 | 页面层级 |
| AppSteps | 导航 | 流程/向导 |
| AppResult | 反馈 | 成功/失败/空结果页 |
| AppDescriptions | 展示 | 详情页键值对，List 只能覆盖简单场景 |
| AppCollapse | 展示 | FAQ/设置分组/折叠面板 |
| AppDateRangePicker | 表单 | DatePicker 已支持 `range`，但只有单日历；双日历区间选择待补 |

### P2：按项目需要

`AppTree` / `AppTreeSelect`、`AppVirtualList` / `AppVirtualTable`、`AppNotification`、`AppTour`、`AppCommand`、`AppRate`、`AppTimeline`、`AppAnchor` / `AppAffix` / `AppBackTop`、`AppImage`、`AppSplitPane` / `AppResizable`。

### 不建议优先做

-   `AppCascader`、`AppTransfer`：Roadmap 已注明暂不实现，避免组件库膨胀。
-   重型富文本、图表、拖拽看板：应作为独立包或业务组合。

## 5. 文档缺口

| 组件/能力 | 缺口 |
| --- | --- |
| AppCheckPanel、AppRadioPanel | 只在 ChoiceListPage / RadioPage 示例中出现，无独立 API 表 |
| AppWindowControls | 只在 DeskShellPage 示例中出现，无独立文档 |
| AppDateTimeField | 被包装组件复用，无独立文档 |
| useChoiceGroup、useChoiceSummary、useValidation | 已导出，无独立文档页 |
| createGooeyPath | 已导出，无文档；更适合作为内部实现 |
| TokensPage | 颜色/尺寸/动效 token 列表不完整 |
| Roadmap | 已完成项仍列在计划；Cascader/Transfer 与「暂不做」矛盾 |

## 6. 实施顺序

1. P0 组件已完成：Form / Divider / Stack / Grid / Row / Col / Drawer / Progress / Avatar。
2. 继续补 P1：Dropdown / Menu、Breadcrumb、Steps、Result、Descriptions、Collapse。
3. 修剩余交互边界：Popover trigger 键盘、Select 多选焦点、AppTable 行键盘与移动端卡片、Upload 上传生命周期。
4. 抽公共逻辑：滑块测量、关闭动画 timer、`toSize`、SFC 解析与文档 playground 代码复用。
5. 补文档缺口：CheckPanel / RadioPanel / WindowControls / composables 独立页。
6. 按项目需要再做 P2。
