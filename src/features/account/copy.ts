import { tr, type Locale } from "@/lib/locale";
import type { Role } from "@/server/auth";

const roleNames = {
  employee: ["Employee", "موظف"],
  coordinator: ["Wellness coordinator", "منسّق العافية"],
  creator: ["Content creator", "صانع المحتوى"],
  planner: ["Event planner", "منظّم الفعاليات"],
  analyst: ["Engagement analyst", "محلّل التفاعل"],
} as const satisfies Record<Role, readonly [string, string]>;

export function roleName(locale: Locale, role: Role) {
  const [english, arabic] = roleNames[role];
  return tr(locale, english, arabic);
}

const messages = {
  loginInvalid: [
    "Enter a valid email and password.",
    "أدخل بريدًا إلكترونيًا صالحًا وكلمة مرور.",
  ],
  loginFailed: [
    "That email and password did not match an account.",
    "البريد الإلكتروني أو كلمة المرور غير صحيحين.",
  ],
  registrationInvalid: [
    "Enter your name, a valid invitation code, and a password of 12–128 characters.",
    "أدخل اسمك ورمز دعوة صالحًا وكلمة مرور من ١٢ إلى ١٢٨ حرفًا.",
  ],
  invitationInvalid: [
    "This invitation is invalid, was replaced, or has already been used.",
    "رمز الدعوة غير صالح أو تم استبداله أو استخدامه بالفعل.",
  ],
  profileInvalid: [
    "Enter a name and a valid timezone.",
    "أدخل اسمًا واختر منطقة زمنية صالحة.",
  ],
  profileSaved: ["Preferences saved.", "تم حفظ التفضيلات."],
  inviteInvalid: [
    "Enter a valid email and select a campaign role.",
    "أدخل بريدًا إلكترونيًا صالحًا واختر دورًا في الحملة.",
  ],
  inviteExists: [
    "This email already has a Workwell account.",
    "هذا البريد الإلكتروني مرتبط بحساب فيWorkWell بالفعل.",
  ],
  inviteCreated: [
    "Share this single-use code with the invited person.",
    "شارك هذا الرمز مع الشخص المدعو. الرمز صالح للاستخدام مرة واحدة.",
  ],
} as const;

export type AccountMessage = keyof typeof messages;

export function accountMessage(locale: Locale, status: AccountMessage) {
  const [english, arabic] = messages[status];
  return tr(locale, english, arabic);
}
