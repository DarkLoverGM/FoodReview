import { cacheLife } from "next/cache";
import AuthHeading from "@/app/components/auth/AuthHeading";
import ForgotPasswordForm from "@/app/components/auth/ForgotPasswordForm";
import { getStaticI18n } from "@/app/i18n/server";

export async function generateMetadata() {
  const { t } = await getStaticI18n();
  return { title: t.meta.forgotPassword };
}

export default async function ForgotPasswordPage() {
  "use cache";
  cacheLife("staticPage");
  const { t } = await getStaticI18n();
  const copy = t.auth.forgot;
  return (
    <>
      <AuthHeading kicker={copy.kicker} title={copy.title} text={copy.text} />
      <ForgotPasswordForm />
    </>
  );
}
