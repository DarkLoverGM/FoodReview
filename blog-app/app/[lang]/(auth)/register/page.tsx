import { cacheLife } from "next/cache";
import AuthHeading from "@/app/components/auth/AuthHeading";
import RegisterForm from "@/app/components/auth/RegisterForm";
import { getStaticI18n } from "@/app/i18n/server";

export async function generateMetadata() {
  const { t } = await getStaticI18n();
  return { title: t.meta.register };
}

export default async function RegisterPage() {
  "use cache";
  cacheLife("staticPage");
  const { t } = await getStaticI18n();
  const copy = t.auth.register;
  return (
    <>
      <AuthHeading kicker={copy.kicker} title={copy.title} text={copy.text} />
      <RegisterForm />
    </>
  );
}
