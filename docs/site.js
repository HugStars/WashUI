export const nav = [
    { value: 'home', label: '开始', icon: 'home' },
    { value: 'guide', label: '指南', icon: 'edit' },
    { value: 'components', label: '组件', icon: 'grid' },
    { value: 'layout', label: '布局', icon: 'layout' },
    { value: 'abilities', label: '能力', icon: 'cpu' },
    { value: 'icons', label: '图标', icon: 'icons' },
    { value: 'playground', label: '实验场', icon: 'terminal' },
]

export const guidePages = [
    { name: 'install', label: '安装', en: 'Install', page: 'InstallPage', path: '/guide/install' },
    { name: 'quick-start', label: '快速开始', en: 'Quick Start', page: 'QuickStartPage', path: '/guide/quick-start' },
    { name: 'theme', label: '主题', en: 'Theme', page: 'ThemePage', path: '/guide/theme' },
    { name: 'roadmap', label: '路线图', en: 'Roadmap', page: 'RoadmapPage', path: '/guide/roadmap' },
]

export const componentGroups = [
    {
        title: '基础',
        items: [
            { name: 'button', label: '按钮', component: 'AppButton', page: 'ButtonPage', path: '/components/button', summary: '操作入口，支持类型、尺寸与加载态。' },
            { name: 'icon-button', label: '图标按钮', component: 'AppIconButton', page: 'IconButtonPage', path: '/components/icon-button', summary: '纯图标操作，支持尺寸、描边、磨砂、选中与加载态。' },
            { name: 'card', label: '卡片', component: 'AppCard', page: 'CardPage', path: '/components/card', summary: '内容分组容器，支持标题、额外区与页脚。' },
            { name: 'code', label: '代码', component: 'AppCode', page: 'CodePage', path: '/components/code', summary: '基于 Speed-highlight 的代码块，支持多语言、行号与复制。' },
            { name: 'chip', label: '标记', component: 'AppChip', page: 'ChipPage', path: '/components/chip', summary: '轻量筛选与状态标记。' },
            { name: 'avatar', label: '头像', component: 'AppAvatar', page: 'AvatarPage', path: '/components/avatar', summary: '图片头像、首字回退与状态点。' },
            { name: 'divider', label: '分隔线', component: 'AppDivider', page: 'DividerPage', path: '/components/divider', summary: '横向或纵向分隔，支持文案、虚线与收缩。' },
            { name: 'tag', label: '标签', component: 'AppTag', page: 'TagPage', path: '/components/tag', summary: '静态属性与状态标签，支持色调、磨砂与展开动画。' },
            { name: 'badge', label: '消息角标', component: 'AppBadge', page: 'BadgePage', path: '/components/badge', summary: '未读数量与状态角标，支持拖拽断开清除。' },
            { name: 'stat', label: '统计', component: 'AppStat', page: 'StatPage', path: '/components/stat', summary: '紧凑的指标展示。' },
            { name: 'animated-number', label: '数字跳动', component: 'AppAnimatedNumber', page: 'NumberPage', path: '/components/animated-number', summary: '只读数字动画，数值变化时平滑跳动。' },
            { name: 'empty', label: '空状态', component: 'AppEmpty', page: 'EmptyPage', path: '/components/empty', summary: '无数据时的占位与操作。' },
            { name: 'list', label: '列表', component: 'AppList', page: 'ListPage', path: '/components/list', summary: 'label / value 列表，支持横线分割、圆角分组、label 在上与选中态。' },
            { name: 'theme-toggle', label: '主题切换', component: 'AppThemeToggle', page: 'ThemeTogglePage', path: '/components/theme-toggle', summary: '亮暗主题切换，内置太阳与月亮图标。' },
        ],
    },
    {
        title: '导航',
        items: [
            { name: 'nav-menu', label: '导航菜单', component: 'AppNavMenu', page: 'NavMenuPage', path: '/components/nav-menu', summary: '分组导航链接，支持图标、角标、选中态与路由组件。' },
            { name: 'tabs', label: '标签页', component: 'AppTabs', page: 'TabsPage', path: '/components/tabs', summary: '参考导航实现的滑动标签切换，支持 nav / plain / group 三种外观。' },
        ],
    },
    {
        title: '数据',
        items: [
            { name: 'table', label: '表格', component: 'AppTable', page: 'TablePage', path: '/components/table', summary: '配置驱动的数据表格，支持排序、行选择、固定列与自定义单元格。' },
            { name: 'pagination', label: '分页', component: 'AppPagination', page: 'PaginationPage', path: '/components/pagination', summary: '受控页码与每页条数，可独立组合到任意列表。' },
        ],
    },
    {
        title: '表单',
        items: [
            { name: 'input', label: '输入框', component: 'AppInput', page: 'InputPage', path: '/components/input', summary: '带标签、提示与校验的输入框。' },
            { name: 'form', label: '表单', component: 'AppForm', page: 'FormPage', path: '/components/form', summary: '字段布局、统一校验、提交与重置。' },
            { name: 'switch', label: '开关', component: 'AppSwitch', page: 'SwitchPage', path: '/components/switch', summary: '二选一状态切换，支持标签对齐、尺寸与禁用。' },
            { name: 'stepper', label: '步进器', component: 'AppStepper', page: 'StepperPage', path: '/components/stepper', summary: '加减按钮与输入结合的精确数值步进。' },
            { name: 'slider', label: '滑块', component: 'AppSlider', page: 'SliderPage', path: '/components/slider', summary: '连续区间内选择数值，支持步长吸附、键盘操作与数值展示。' },
            { name: 'check', label: '复选框', component: 'AppCheck', page: 'CheckPage', path: '/components/check', summary: '单个复选框 + 分组复选框，支持排列、对齐与半选。' },
            { name: 'radio', label: '单选框', component: 'AppRadio', page: 'RadioPage', path: '/components/radio', summary: '单个单选框 + 分组单选框，排版能力与复选框一致。' },
            { name: 'check-menu', label: '多选菜单', component: 'AppCheckMenu', page: 'CheckMenuPage', path: '/components/check-menu', summary: '按钮触发的多选，支持浮层与弹框两种形态。' },
            { name: 'select', label: '下拉框', component: 'AppSelect', page: 'SelectPage', path: '/components/select', summary: '带标签、分组与校验的下拉选择，支持单选与多选。' },
            { name: 'select-panel', label: '下拉面板', component: 'AppSelectPanel', page: 'SelectPanelPage', path: '/components/select-panel', summary: '下拉框使用的可复用选项面板。' },
            { name: 'pin-input', label: '验证码输入', component: 'AppPinInput', page: 'PinInputPage', path: '/components/pin-input', summary: '逐格输入验证码，支持自动跳格、粘贴、密码模式与完成回调。' },
            { name: 'choice-list', label: '选择列表', component: 'AppChoiceList', page: 'ChoiceListPage', path: '/components/choice-list', summary: '复选框 / 单选框共享的列表面板核心。' },
            { name: 'upload', label: '上传', component: 'AppUpload', page: 'UploadPage', path: '/components/upload', summary: '选择、拖拽、校验与文件列表。' },
            { name: 'color-picker', label: '颜色选择', component: 'AppColorPicker', page: 'ColorPickerPage', path: '/components/color-picker', summary: '自绘颜色面板，支持 HEX / RGB / HSL、色相、明度与预设色。' },
            { name: 'date-picker', label: '日期选择', component: 'AppDatePicker', page: 'DatePickerPage', path: '/components/date-picker', summary: '自绘日期面板，支持范围、校验与快捷按钮。' },
            { name: 'time-picker', label: '时间选择', component: 'AppTimePicker', page: 'TimePickerPage', path: '/components/time-picker', summary: '自绘时间面板，支持范围、步长与快捷按钮。' },
            { name: 'datetime-picker', label: '日期时间选择', component: 'AppDateTimePicker', page: 'DateTimePickerPage', path: '/components/datetime-picker', summary: '日期与时间一体选择，支持快捷项与校验。' },
            { name: 'textarea', label: '文本域', component: 'AppTextarea', page: 'TextareaPage', path: '/components/textarea', summary: '多行输入，支持行数、列数、缩放、尺寸与磨砂。' },
        ],
    },
    {
        title: '反馈',
        items: [
            { name: 'panel', label: '展示框', component: 'AppPanel', page: 'PanelPage', path: '/components/panel', summary: '带色调的状态与信息展示。' },
            { name: 'popover', label: '弹出框', component: 'AppPopover', page: 'PopoverPage', path: '/components/popover', summary: '点击触发、浮层展示内容。' },
            { name: 'dialog', label: '弹框', component: 'AppDialog', page: 'DialogPage', path: '/components/dialog', summary: '受控弹框，含焦点陷阱与移动端手势。' },
            { name: 'drawer', label: '抽屉', component: 'AppDrawer', page: 'DrawerPage', path: '/components/drawer', summary: '从屏幕边缘滑入的模态面板，支持四个方向。' },
            { name: 'image-preview', label: '图片预览', component: 'AppImagePreview', page: 'ImagePreviewPage', path: '/components/image-preview', summary: '全屏图片浏览，支持缩放、拖动、切换与列表模式。' },
            { name: 'tooltip', label: '文字提示', component: 'AppTooltip', page: 'TooltipPage', path: '/components/tooltip', summary: '跟随触发器的悬停提示，默认出现在右下方。' },
            { name: 'hint', label: '提示文本', component: 'AppHint', page: 'HintPage', path: '/components/hint', summary: '小号提示文本与提示块，支持语义色和图标。' },
        ],
    },
    {
        title: '加载',
        items: [
            { name: 'spinner', label: '加载指示', component: 'AppSpinner', page: 'SpinnerPage', path: '/components/spinner', summary: '行内加载指示，支持旋转圈与呼吸状态点。' },
            { name: 'progress', label: '进度条', component: 'AppProgress', page: 'ProgressPage', path: '/components/progress', summary: '条形或环形进度，支持语义色与不确定进度。' },
            { name: 'skeleton', label: '骨架屏', component: 'AppSkeleton', page: 'SkeletonPage', path: '/components/skeleton', summary: '内容占位与渐进加载。' },
        ],
    },
]

export const layoutPages = [
    { name: 'layout', label: '概览', en: 'Layout', component: '布局', page: 'LayoutPage', path: '/layout', summary: '导航、标题与页面过渡的组合方式。' },
    { name: 'atoms', label: '布局原子', component: 'AppStack', page: 'LayoutAtomsPage', path: '/layout/atoms', summary: 'Stack、Grid 与 24 栅格基础布局。' },
    { name: 'route-bar', label: '路由进度条', component: 'AppRouteBar', page: 'RouteBarPage', path: '/layout/route-bar', summary: '固定在顶部的路由加载进度条。' },
    { name: 'shell', label: '壳层', component: 'AppShell', page: 'ShellPage', path: '/layout/shell', summary: '页面骨架、导航与页脚。' },
    { name: 'desk-shell', label: '桌面壳层', component: 'AppDeskShell', page: 'DeskShellPage', path: '/layout/desk-shell', summary: '桌面窗口壳层：顶部标题栏、左侧导航与独立滚动内容区。' },
    { name: 'page-header', label: '页面标题', component: 'PageHeader', page: 'PageHeaderPage', path: '/layout/page-header', summary: '投递到壳层顶部栏的标题。' },
    { name: 'page-bar', label: '页面操作栏', component: 'PageBar', page: 'PageBarPage', path: '/layout/page-bar', summary: '桌面端留在页面中，移动端投递到顶部标题栏。' },
    { name: 'page-transition', label: '页面过渡', component: 'PageTransition', page: 'PageTransitionPage', path: '/layout/page-transition', summary: '路由切换的 out-in 过渡。' },
]

export const componentPages = componentGroups.flatMap(group => group.items)

export const iconPages = [
    { name: 'icons', label: '图标', en: 'Icons', page: 'IconPage', path: '/icons' },
]

export const composablePages = [
    { name: 'use-theme', label: '主题', en: 'useTheme', page: 'UseThemePage', path: '/composables/theme', summary: '亮暗模式与跟随系统。' },
    { name: 'use-clipboard', label: '剪贴板', en: 'useClipboard', page: 'UseClipboardPage', path: '/composables/clipboard', summary: '复制文本与 copied 状态。' },
    { name: 'use-request', label: '请求', en: 'useRequest', page: 'UseRequestPage', path: '/composables/request', summary: '加载、错误与取消状态。' },
]

export const abilityOverview = { name: 'abilities', label: '能力总览', en: 'Abilities', path: '/abilities' }

export const utilsPages = [
    { name: 'utils-bytes', label: '字节与速率', en: 'Bytes', page: 'UtilsBytesPage', path: '/utils/bytes', summary: '字节数、传输速率、耗时与大数字，支持小数位、固定单位与链式格式化器。' },
    { name: 'utils-number', label: '数字与文本', en: 'Number', page: 'UtilsNumberPage', path: '/utils/number', summary: '千分位、百分比、货币、补零、截断与区间限制。' },
    { name: 'utils-date', label: '日期与时间', en: 'Date', page: 'UtilsDatePage', path: '/utils/date', summary: '日期格式化、解析、周边界与相对时间。' },
    { name: 'utils-async', label: '防抖与节流', en: 'Async', page: 'UtilsAsyncPage', path: '/utils/async', summary: '限制输入、滚动等高频函数的执行次数，返回函数带 cancel()。' },
]

export const servicePages = [
    { name: 'toast', label: '轻提示', en: 'Toast', page: 'ToastPage', path: '/services/toast', summary: '全局消息提示，支持类型、停留与更新。' },
    { name: 'loading', label: '加载', en: 'Loading', page: 'LoadingPage', path: '/services/loading', summary: '全局加载遮罩，支持多任务与优先级。' },
]

export function pageLabel(item) {
    if (!item) return ''
    const suffix = item.en || (/^[A-Z]/.test(item.component || '') ? item.component : '')
    return suffix && suffix !== item.label ? `${item.label} ${suffix}` : item.label
}

export const sections = {
    guide: { title: '指南', groups: [{ title: '', items: guidePages }] },
    components: {
        title: '组件',
        groups: [
            { title: '总览', items: [{ name: 'components', label: '组件总览', path: '/components' }] },
            ...componentGroups,
        ],
    },
    layout: { title: '布局', groups: [{ title: '页面结构', items: layoutPages }] },
    abilities: {
        title: '能力',
        groups: [
            { title: '总览', items: [abilityOverview] },
            { title: '全局服务', items: servicePages },
            { title: '组合式函数', items: composablePages },
            {
                title: '工具函数',
                items: utilsPages
            },
            { title: '设计变量', items: [{ name: 'tokens', label: '颜色 / 圆角 / 层级', path: '/tokens' }] },
        ],
    },
}

export const pageNav = buildPageNav()

/**
 * 拼接文档底部“上一页 / 下一页”的顺序
 * 默认从侧边栏 sections 自动派生，保证和左侧导航完全一致；
 * 图标这类不在侧边栏里的独立页面放在最后。
 * @returns {Array<object>} 页面列表
 */
function buildPageNav() {
    const sidebarPages = [
        ...flattenGroups(sections.guide),
        ...flattenGroups(sections.components),
        ...flattenGroups(sections.layout),
        ...flattenGroups(sections.abilities)
    ]

    const seen = new Set()
    const pages = []

    for (const item of sidebarPages) {
        if (!item?.name || seen.has(item.name)) continue
        seen.add(item.name)
        pages.push(item)
    }

    for (const item of iconPages) {
        if (!item?.name || seen.has(item.name)) continue
        seen.add(item.name)
        pages.push(item)
    }

    return pages
}

/**
 * 展开一个 section 的所有分组页面
 * @param {object} section 侧边栏配置
 * @returns {Array<object>} 页面列表
 */
function flattenGroups(section) {
    return (section?.groups || []).flatMap(group => group.items || [])
}

/**
 * 自定义底部翻页顺序：只写页面 name，未列出的页面自动追加。
 * 例如 pageOrder = ['icons', 'theme', 'tokens']，改这一处即可，不用再动 pageNav。
 * @type {string[]}
 */
export const pageOrder = []

export const orderedPageNav = buildOrderedPageNav()

/**
 * 按 pageOrder 重排页面；未列出的保持默认顺序
 * @returns {Array<object>} 重排后的页面列表
 */
function buildOrderedPageNav() {
    if (!pageOrder.length) return pageNav

    const map = new Map(pageNav.map(item => [item.name, item]))
    const ordered = pageOrder.map(name => map.get(name)).filter(Boolean)
    const rest = pageNav.filter(item => !pageOrder.includes(item.name))
    return [...ordered, ...rest]
}
