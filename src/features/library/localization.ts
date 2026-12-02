import { localeTag, tr, type Locale } from '@/lib/locale';
import { resourceFormatLabel, type Resource, type ResourceFormat, type ResourceTopic } from './catalog';
import { blogStatusLabels, type BlogStatus } from './editor-model';

type Translation = {
  title: string;
  summary: string;
  takeaways: readonly string[];
  relatedLabel: string;
  sections?: readonly { heading: string; text: string }[];
};

const translations: Readonly<Record<string, Translation>> = {
  'a-shutdown-ritual-for-remote-work': {
    title: 'خطوات بسيطة لاختتام يوم العمل عن بُعد',
    summary: 'اختم يوم عملك بوضوح، حتى لو لم يفصل بين مكتبك والأريكة سوى خطوات قليلة.',
    takeaways: [
      'دوّن أول مهمة ستعمل عليها غدًا.',
      'اختر إشارة صغيرة تذكّرك بأن يوم العمل قد انتهى.',
      'اتفق مع فريقك على آلية التواصل في الحالات العاجلة وما يمكن تأجيله حتى الغد.',
    ],
    relatedLabel: 'افتح مراجعة نهاية يوم العمل',
    sections: [
      { heading: 'اترك لنفسك نقطة بداية', text: 'في الدقائق الأخيرة من يوم العمل، راجع مهامك الجارية ودوّن أول مهمة ستباشرها غدًا. حدّدها بوضوح حتى يمكنك البدء دون الحاجة إلى إعادة فتح كل علامات التبويب أو قراءة المحادثات من جديد.' },
      { heading: 'اختر إشارة تناسب مساحتك', text: 'جرّب وضع دفترك جانبًا أو إطفاء مصباح المكتب أو الابتعاد عن مكان العمل بضع خطوات. إذا كنت تتشارك الغرفة مع غيرك أو تعمل إلى طاولة الطعام، فقد تساعدك حركة بسيطة على الانتقال إلى بقية مسائك.' },
      { heading: 'سهّل تسليم المهام', text: 'إذا كان أحد زملائك يعتمد عليك بعد انتهاء ساعات عملك، فاتفق معه على ما يُعد عاجلًا وكيف يمكنه التواصل معك. اترك ملاحظة موجزة عند الحاجة، ثم أغلق محادثات العمل حتى موعد بدايتك التالي.' },
    ],
  },
  'staying-active-while-working-remotely': {
    title: 'كيف تحافظ على نشاطك أثناء العمل عن بُعد؟',
    summary: 'ابحث عن فرص بسيطة للحركة بين الاجتماعات والمهام وأثناء فترات الجلوس الطويلة.',
    takeaways: [
      'استفد من الفواصل في جدولك، مثل نهاية اجتماع أو بداية استراحة الغداء.',
      'اختر حركة تناسب مساحتك وجسمك ومستوى طاقتك.',
      'اربط استراحة قصيرة ومتكررة بجزء مألوف من يوم عملك.',
    ],
    relatedLabel: 'ابدأ استراحة للحركة',
  },
  'a-water-break-that-fits-your-day': {
    title: 'استراحة لشرب الماء تناسب يومك',
    summary: 'اربط شرب الماء بنشاط تقوم به بالفعل خلال يوم عملك من المنزل.',
    takeaways: [
      'اختر حدثًا يتكرر في يوم عملك، مثل نهاية اجتماعك الأول.',
      'ضع كوبك أو زجاجتك المفضلة في متناول يدك.',
      'سجّل أوقات شرب الماء لتعرف أيها أسهل في التكرار.',
    ],
    relatedLabel: 'افتح متتبّع شرب الماء',
    sections: [
      { heading: 'انتبه إلى لحظات التوقّف المعتادة', text: 'فكّر في نهاية اجتماع أو الانتهاء من الرد على الرسائل أو بداية الغداء. اختر واحدة من هذه اللحظات لتذكّرك بشرب الماء. إذا كان جدولك يتغير كثيرًا، اربط الاستراحة بالنشاط نفسه بدلًا من تحديد ساعة ثابتة.' },
      { heading: 'ضع الماء في متناول يدك', text: 'ضع كوبك أو زجاجتك المفضلة بالقرب منك عند بدء العمل. إذا أردت معرفة ما شربته، سجّل الكمية في متتبّع شرب الماء كلما أخذت رشفة أو استراحة.' },
      { heading: 'راجع اختيارك بعد أيام', text: 'اسأل نفسك إن كانت الاستراحة تناسب إيقاع يومك. إذا تداخلت مع عملك، جرّب وقتًا أهدأ مثل تحضير الغداء أو بداية الدوام.' },
    ],
  },
  'mindful-breathing-exercise': {
    title: 'تمرين التنفّس الواعي',
    summary: 'تمرين موجّه من مبادرة «Every Mind Matters» التابعة لهيئة الخدمات الصحية البريطانية، لأخذ استراحة هادئة خلال اليوم.',
    takeaways: [
      'اختر لحظة هادئة بين مهام العمل إذا أمكن.',
      'تابع التمرين بالوتيرة التي تناسبك أو استغل الوقت للجلوس بهدوء.',
    ],
    relatedLabel: 'خذ استراحة للتأمل',
  },
  'healthy-eating-habits-for-remote-employees': {
    title: 'عادات غذائية صحية عند العمل عن بُعد',
    summary: 'أفكار عملية لتخطيط الوجبات وتخصيص وقت للطعام والماء أثناء العمل من المنزل.',
    takeaways: [
      'فكّر في وجبة الغداء قبل أن يبدأ الجزء الأكثر ازدحامًا من يومك.',
      'احتفظ بمكوّنات وجبة تحبها ويمكنك تحضيرها بسرعة.',
      'خصّص وقتًا مستقلًا لتناول الطعام متى أتاح جدولك ذلك.',
    ],
    relatedLabel: 'افتح متتبّع شرب الماء',
  },
  'a-work-corner-you-can-reset': {
    title: 'جهّز ركن عمل يسهل ترتيبه',
    summary: 'اجعل مساحة صغيرة أكثر راحة للعمل، حتى لو اضطررت إلى جمع أدواتك بعد آخر اجتماع.',
    takeaways: [
      'خصّص مكانًا يسهل الوصول إليه للأدوات الأكثر استخدامًا.',
      'رتّب أدواتك بحيث يسهل نقلها إذا كنت تستخدم المساحة لأغراض أخرى.',
      'خطّط لاستراحة قصيرة إذا لاحظت أنك تبقى في وضعية واحدة مدة طويلة.',
    ],
    relatedLabel: 'افتح مؤقّت استراحة الحركة',
    sections: [
      { heading: 'رتّب المكان بما يناسب مهمتك الحالية', text: 'ابدأ بالشاشة والكرسي وسطح العمل المتاح لديك. إذا جعل الوهج القراءة صعبة، جرّب نقل المصباح أو إغلاق الستارة. وإذا كنت تستخدم لوحة مفاتيح أو فأرة منفصلة، فضعها بحيث تصل إليها بسهولة.' },
      { heading: 'سهّل تغيير وضعيتك', text: 'قد تناسب الطاولة المشتركة العمل على الحاسوب المحمول، في حين قد يكون مقعد آخر أريح لإجراء مكالمة قصيرة. رتّب مكانك بحسب مهامك واترك مجالًا لتغيير وضعيتك بينها.' },
      { heading: 'خصّص مكانًا ثابتًا لكل أداة', text: 'إذا كنت تفرغ مساحة العمل يوميًا، فاحتفظ بالشاحن والدفتر والسماعات في حقيبة أو صينية صغيرة. اجعل جمع الأدوات آخر خطوة في يوم عملك حتى يسهل تجهيز المكان غدًا.' },
    ],
  },
  'quality-sleep-for-remote-workers': {
    title: 'أهمية النوم الجيد عند العمل عن بُعد',
    summary: 'تعرّف على عادات مسائية وحدود للعمل تفسح المجال للراحة.',
    takeaways: [
      'اختر نشاطًا مسائيًا بسيطًا تكرّره في أيام العمل المعتادة.',
      'دوّن ما لم تنتهِ منه حتى يسهل الرجوع إليه لاحقًا.',
      'لاحظ ما يساعدك على الاسترخاء عندما تعمل من المنزل.',
    ],
    relatedLabel: 'اقرأ خطوات اختتام يوم العمل',
  },
  'staying-connected-when-your-team-works-remotely': {
    title: 'كيف تبقى على تواصل مع فريقك عن بُعد؟',
    summary: 'طرق بسيطة لإفساح المجال للمحادثات والتواصل مع الزملاء خلال أسبوع العمل.',
    takeaways: [
      'اترك مساحة لمحادثات اجتماعية اختيارية إلى جانب تحديثات العمل.',
      'وفّر خيارًا يتيح للزملاء من مناطق زمنية مختلفة المشاركة في أوقاتهم.',
      'ابدأ بالزملاء أو المجموعات التي ترتاح إلى التواصل معها.',
    ],
    relatedLabel: 'تصفّح الفعاليات الافتراضية',
    sections: [
      { heading: 'اجعل الدعوة سهلة القبول', text: 'جرّب لقاءً افتراضيًا قصيرًا على فنجان قهوة أو محادثة ودّية في وقت يناسب الطرفين. توضّح الدعوة المباشرة للزملاء ما تقترحه، وتترك لهم حرية المشاركة دون تحويلها إلى اجتماع دوري.' },
      { heading: 'راعِ اختلاف الجداول', text: 'في الفريق الموزّع، افتح نقاشًا اختياريًا يستطيع الجميع الرد عليه في الوقت الذي يناسبهم. قد يفتح سؤال بسيط عما سهّل العمل هذا الأسبوع بابًا لتبادل أفكار عملية وتجارب شخصية.' },
      { heading: 'كرّر ما يناسب الفريق', text: 'إذا بدت الطريقة مناسبة، فاسأل الآخرين إن كانوا يرغبون في تكرارها. اترك للجميع حرية التجاوز أو اقتراح طريقة أسهل للمشاركة.' },
    ],
  },
  'mindfulness-while-working-remotely': {
    title: 'اليقظة الذهنية والعافية النفسية أثناء العمل عن بُعد',
    summary: 'تأمّل أثر الاستراحات من الشاشة والانتباه وحدود العمل والتواصل اليومي.',
    takeaways: [
      'خذ استراحة قصيرة بين مهمتين من مهام عملك المعتادة.',
      'انتبه إلى ما حولك قبل العودة إلى المهمة التالية.',
      'تذكّر شخصًا أو جهة دعم ترتاح إلى التواصل معها.',
    ],
    relatedLabel: 'خذ استراحة للتأمل',
  },
  'social-connection-video': {
    title: 'التواصل الاجتماعي',
    summary: 'تستعرض مبادرة «Every Mind Matters» التابعة لهيئة الخدمات الصحية البريطانية طرقًا بسيطة للتواصل مع الآخرين والبقاء على اتصال بهم.',
    takeaways: [
      'فكّر في شخص تودّ الاطمئنان عليه هذا الأسبوع.',
      'اختر طريقة تواصل تناسب جدولكما وتفضيلاتكما.',
    ],
    relatedLabel: 'اقرأ عن التواصل مع فريقك عن بُعد',
  },
  'setting-up-your-home-workstation': {
    title: 'جهّز مساحة عملك في المنزل',
    summary: 'توضح ميغ هونان، مستشارة بيئة العمل بجامعة كاليفورنيا، كيف ترتّب مساحة عمل بأدوات منزلية شائعة.',
    takeaways: [
      'انظر إلى الكرسي والشاشة وسطح العمل معًا عند ترتيب المكان.',
      'فكّر في التغييرات التي يمكنك تجربتها بأشياء متوفرة لديك في المنزل.',
    ],
    relatedLabel: 'اقرأ دليل ترتيب ركن العمل',
  },
  'tips-for-better-sleep-video': {
    title: 'نصائح لنوم أفضل',
    summary: 'أفكار من مبادرة «Every Mind Matters» التابعة لهيئة الخدمات الصحية البريطانية لتخصيص وقت للاسترخاء مساءً.',
    takeaways: [
      'لاحظ متى ينتهي العمل ويبدأ وقتك الخاص حاليًا.',
      'اختر تذكيرًا أو عادة واحدة تسهّل عليك هذا الانتقال.',
    ],
    relatedLabel: 'جرّب خطوات اختتام يوم العمل',
  },
};

const topics: Record<ResourceTopic, string> = {
  'Working from home': 'العمل من المنزل',
  'Physical wellbeing': 'العافية البدنية',
  'Mental health': 'الصحة النفسية',
};

const formats: Record<ResourceFormat, string> = {
  All: 'الكل',
  Videos: 'فيديوهات',
  Blogs: 'تدوينات',
  Articles: 'مقالات',
};

const kinds: Record<Resource['format'], string> = {
  Videos: 'فيديو',
  Blogs: 'تدوينة',
  Articles: 'مقال',
};

const statuses: Record<BlogStatus, string> = {
  draft: 'مسودة',
  review: 'قيد المراجعة',
  approved: 'معتمدة',
  published: 'منشورة',
};

const relatedActivities: Readonly<Record<string, string>> = {
  '/activities': 'تصفّح الأنشطة التفاعلية',
  '/activities/water': 'افتح متتبّع شرب الماء',
  '/activities/movement': 'ابدأ استراحة للحركة',
  '/activities/mindfulness': 'خذ استراحة للتأمل',
  '/activities/shutdown': 'افتح مراجعة نهاية يوم العمل',
};

const providers: Readonly<Record<string, string>> = {
  'NHS Every Mind Matters': 'مبادرة Every Mind Matters البريطانية',
  'UC Center for Occupational and Environmental Health': 'مركز الصحة المهنية والبيئية بجامعة كاليفورنيا',
};

export function topicLabel(locale: Locale, topic: ResourceTopic) {
  return tr(locale, topic, topics[topic]);
}

export function formatLabel(locale: Locale, format: ResourceFormat) {
  return tr(locale, format, formats[format]);
}

export function resourceKindLabel(locale: Locale, format: Resource['format']) {
  return tr(locale, resourceFormatLabel(format), kinds[format]);
}

export function blogStatusLabel(locale: Locale, status: BlogStatus) {
  return tr(locale, blogStatusLabels[status], statuses[status]);
}

export function activityLabel(locale: Locale, href: string, label: string) {
  return tr(locale, label, relatedActivities[href] ?? label);
}

export function libraryResultCount(locale: Locale, count: number) {
  const amount = new Intl.NumberFormat(localeTag(locale)).format(count);
  if (locale !== 'ar') return amount + (count === 1 ? ' resource' : ' resources');
  if (count === 0) return 'لا توجد موارد';
  if (count === 1) return 'مورد واحد';
  if (count === 2) return 'موردان';
  const suffix = count % 100;
  return amount + (suffix >= 3 && suffix <= 10 ? ' موارد' : ' موردًا');
}

function arabicReadTime(readTime: string) {
  const match = /^(\d+)(?:–(\d+))? min read$/.exec(readTime);
  if (!match) return readTime;

  const start = Number(match[1]);
  const end = match[2] ? Number(match[2]) : null;
  const formatter = new Intl.NumberFormat(localeTag('ar'));
  if (end !== null) return formatter.format(start) + '–' + formatter.format(end) + ' دقائق للقراءة';
  if (start === 1) return 'دقيقة للقراءة';
  if (start === 2) return 'دقيقتان للقراءة';
  return formatter.format(start) + (start >= 3 && start <= 10 ? ' دقائق للقراءة' : ' دقيقة للقراءة');
}

export function localizeResource<T extends Resource>(locale: Locale, resource: T): T {
  if (locale !== 'ar') return resource;

  const translation = Object.hasOwn(translations, resource.slug) ? translations[resource.slug] : undefined;
  const relatedLabel = translation?.relatedLabel ?? activityLabel(locale, resource.related.href, resource.related.label);
  return {
    ...resource,
    title: translation?.title ?? resource.title,
    summary: translation?.summary ?? resource.summary,
    takeaways: translation?.takeaways ?? resource.takeaways,
    related: { ...resource.related, label: relatedLabel },
    ...(resource.format === 'Videos'
      ? { provider: providers[resource.provider] ?? resource.provider }
      : { readTime: arabicReadTime(resource.readTime) }),
    ...(resource.format === 'Blogs' && translation?.sections ? { sections: translation.sections } : {}),
  };
}
