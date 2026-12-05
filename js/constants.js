/**
 * ============================================================
 *  constants.js — 做更好的自己 · 常量与文案
 * ============================================================
 *  对应需求文档《做更好的自己》附录 A / B / C 及第 9 节健康口径。
 *  想调整文案、枚举、阶段日期，直接改这个文件。
 */

const APP_NAME = '做更好的自己';
const APP_SUBTITLE = '动和不动时间都一样会流逝，但动起来可以获得一个进步的自己';

// 免责声明（全应用统一）
const DISCLAIMER = '本内容为通用健康科普，不能替代医生诊断与治疗，具体方案请遵医嘱。';
const MEDICAL_BOUNDARY = '本应用只做记录与趋势展示，不提供诊断、不推荐药物、不调整用药。如遇明显不适、出血异常、指标持续异常或运动中不适，建议及时就医 / 咨询主治医生。';

// 运动强度限制提示（当前阶段肝功待复查，默认保守低强度档）
const INTENSITY_NOTICE = '当前阶段建议选择轻松 / 微喘档，先把运动习惯养起来，避免剧烈运动。';
const HARD_RESTRICTED_NOTICE = '「吃力」强度在当前阶段不建议，建议降到轻松 / 微喘档。';

// ==========================================
//  三阶段时间线（附录 C）
// ==========================================
const STAGES = [
  { key: 'start',  name: '起步期', start: '2026-11-24', end: '2026-12-14', days: 20, theme: '建立启动节奏', goal: '不追成果，先养成每天打开、动手的习惯' },
  { key: 'advance', name: '推进期', start: '2026-12-15', end: '2027-01-11', days: 27, theme: '聚焦创业主线，健康行为稳定化', goal: '每周有可见推进，运动和饮食行为连续' },
  { key: 'sprint',  name: '冲刺期', start: '2027-01-12', end: '2027-02-04', days: 23, theme: '收尾与复盘', goal: '清点三个月成果，形成阶段结论' },
];

// 除夕（倒计时终点）
const FINALE_DATE = '2027-02-05';

// ==========================================
//  默认作息时段（附录 A）
// ==========================================
const TIME_SLOTS = [
  { key: 'morning',    start: 0,    end: 480,  label: '起床后 ~ 8:00',   advice: '定今日 1 个创业动作；可选记体重；渐进早起' },
  { key: 'lunch',      start: 720,  end: 810,  label: '12:00 ~ 13:30',   advice: '记午餐；餐后走路 10–15 分钟' },
  { key: 'evening',    start: 1110, end: 1170, label: '18:30 ~ 19:30',   advice: '居家活动或走路；记晚餐' },
  { key: 'startup',    start: 1200, end: 1290, label: '20:00 ~ 21:30',   advice: '创业动作黄金时段：灵感、整理、产出' },
  { key: 'retrospect', start: 1290, end: 1350, label: '21:30 ~ 22:30',   advice: '补记当天行动、归类灵感；如需测血糖 / 尿酸此时段记录' },
  { key: 'bedtime',    start: 1350, end: 1440, label: '睡前',            advice: '记上床时间' },
];
const TIME_SLOT_FALLBACK = '现在没有固定安排，顺手做一件小事即可。';

// ==========================================
//  枚举值（附录 B）
// ==========================================
const ACTION_CATEGORIES = [
  { key: 'life',    label: '生活' },
  { key: 'health',  label: '健康' },
  { key: 'startup', label: '创业' },
];

const MEAL_TYPES = [
  { key: 'breakfast', label: '早餐' },
  { key: 'lunch',     label: '午餐' },
  { key: 'dinner',    label: '晚餐' },
  { key: 'snack',     label: '加餐' },
];

const MEAL_CATEGORIES = [
  { key: 'refined_grain', label: '精米白面' },
  { key: 'whole_grain',   label: '粗粮' },
  { key: 'vegetable',     label: '蔬菜' },
  { key: 'protein',       label: '蛋白' },
  { key: 'oil',           label: '油脂' },
  { key: 'sweets',        label: '甜食' },
  { key: 'sugary_drink',  label: '含糖饮料' },
  { key: 'fried',         label: '油炸' },
  { key: 'high_purine',   label: '高嘌呤' },
  { key: 'alcohol',       label: '酒精' },
  { key: 'high_salt',     label: '高盐' },
  { key: 'caffeine',      label: '咖啡因' },
];

const PORTIONS = [
  { key: 'small',  label: '少' },
  { key: 'medium', label: '中' },
  { key: 'large',  label: '多' },
];

const AFTERFEELS = [
  { key: 'normal',      label: '正常' },
  { key: 'sleepy',      label: '犯困' },
  { key: 'hungry_soon', label: '易饿' },
  { key: 'stuffed',     label: '撑' },
];

const EXERCISE_TYPES = [
  { key: 'walk',          label: '平地走路' },
  { key: 'postmeal_walk', label: '餐后散步' },
  { key: 'online_dance',  label: '网络跟跳操' },
  { key: 'stretch',       label: '拉伸放松' },
  { key: 'home_strength', label: '居家轻力量' },
  { key: 'other',         label: '其他' },
];

const DANCE_VERSIONS = [
  { key: 'no_jump_low', label: '无跳跃低冲击' },
  { key: 'low_impact',  label: '低冲击' },
  { key: 'high_impact', label: '有跳跃高强度（当前受限）', restricted: true },
];

const INTENSITIES = [
  { key: 'easy', label: '轻松' },
  { key: 'mild', label: '微喘（能正常说话）' },
  { key: 'hard', label: '吃力', restricted: true },
];

const MOODS = [
  { key: 'calm',     label: '平稳' },
  { key: 'irritable', label: '烦躁' },
  { key: 'low',      label: '低落' },
  { key: 'anxious',  label: '焦虑' },
];

// 饮食品类 → 温和提示（第 9.3 节）
const DIET_HINTS = {
  sugary_drink: '含糖饮料中的果糖可能升高尿酸、影响血糖，白水是更稳妥的选择。',
  alcohol: '酒精会影响尿酸排泄和肝脏代谢，恢复阶段建议避免。',
  high_purine: '动物内脏、浓肉汤、部分海鲜嘌呤较高，可偶尔少量、搭配蔬菜和足量饮水。',
};

// 饮食规则化轻提示（第 6.2 节，只做参考不做诊断）
const DIET_RULE_HINTS = {
  no_vegetable: '这餐似乎没有蔬菜，加点绿叶菜会更有饱腹感，也有利于血糖稳定。',
  many_staple: '主食偏多，可以留意搭配蛋白质和蔬菜一起吃。',
  staple_plus_sweet: '主食和甜食 / 含糖饮料一起吃，血糖容易波动，可以考虑分开或减量。',
};

// 行动计数快速入口占位示例
const ACTION_EXAMPLES = ['收拾了客厅', '换了猫砂', '刷了鞋'];

// ==========================================
//  第二阶段：指标 / 创业 / 我的 相关枚举与文案
// ==========================================

// 血糖类型
const GLUCOSE_TYPES = [
  { key: 'fasting', label: '空腹' },
  { key: 'postprandial_2h', label: '餐后 2 小时' },
  { key: 'random', label: '随机' },
];

// 围度部位
const MEASUREMENT_TYPES = [
  { key: 'waist', label: '腰围' },
  { key: 'hip', label: '臀围' },
  { key: 'chest', label: '胸围' },
  { key: 'thigh', label: '大腿围' },
  { key: 'arm', label: '上臂围' },
  { key: 'calf', label: '小腿围' },
];

// 月经经量与痛经
const PERIOD_FLOWS = [
  { key: 'light', label: '偏少' },
  { key: 'medium', label: '正常' },
  { key: 'heavy', label: '偏多' },
];
const PERIOD_PAIN = [
  { key: 'none', label: '无' },
  { key: 'mild', label: '轻微' },
  { key: 'moderate', label: '可忍' },
  { key: 'severe', label: '明显' },
];
const PERIOD_WARNING = '如果出现连续出血超过 8 天、出血量明显增多或剧烈腹痛，建议及时就医。';

// 灵感箱
const IDEA_TYPES = [
  { key: 'idea', label: '想法' },
  { key: 'topic', label: '选题' },
  { key: 'material', label: '素材' },
  { key: 'product', label: '产品' },
];
const IDEA_STATUSES = [
  { key: 'inbox', label: '待处理' },
  { key: 'doing', label: '进行中' },
  { key: 'done', label: '已转化' },
  { key: 'parked', label: '先放着' },
];

// 创业动作分类
const STARTUP_ACTION_TYPES = [
  { key: 'content', label: '内容' },
  { key: 'product', label: '产品' },
  { key: 'channel', label: '渠道' },
  { key: 'learning', label: '学习' },
  { key: 'other', label: '其他' },
];

// 里程碑阶段（灵感池 → 选题 → 素材 → 作品 → 发布）
const MILESTONE_STAGES = [
  { key: 'idea_pool', label: '灵感池' },
  { key: 'topic', label: '选题筛选' },
  { key: 'material', label: '素材积累' },
  { key: 'draft', label: '作品雏形' },
  { key: 'publish', label: '发布尝试' },
];

// 复查项目
const CHECKUP_TYPES = [
  { key: 'liver', label: '肝功能' },
  { key: 'uric', label: '尿酸' },
  { key: 'glucose', label: '血糖' },
  { key: 'bp', label: '血压' },
  { key: 'other', label: '其他' },
];

// 科普（医学边界：只科普，不诊断）
const HEALTH_INFO = [
  { title: '关于体重', text: '体重受水分、饮食、运动等多重因素影响，建议固定时间（如晨起空腹）记录，看长期趋势而非单日波动，每周称 2–3 次即可。' },
  { title: '关于尿酸', text: '尿酸偏高常见于高嘌呤饮食、饮水不足等。多喝水、控制海鲜 / 动物内脏 / 浓肉汤，有助于尿酸代谢。是否用药请遵医嘱。' },
  { title: '关于血糖', text: '规律作息、控制精制主食和含糖饮料、餐后适当活动，有助于血糖平稳。空腹与餐后数值意义不同，异常请咨询医生。' },
  { title: '关于血压', text: '测量前建议静坐 5 分钟，同一时间段多次测量更可比。持续偏高请及时就医。' },
  { title: '关于运动', text: '当前阶段以低强度为主（轻松 / 微喘），循序渐进。运动中如出现胸闷、明显不适，请立即停止。' },
];
