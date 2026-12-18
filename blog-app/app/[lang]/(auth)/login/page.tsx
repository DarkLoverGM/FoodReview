import { cacheLife } from "next/cache";
import AuthHeading from "@/app/components/auth/AuthHeading";
import LoginForm from "@/app/components/auth/LoginForm";
import { getStaticI18n } from "@/app/i18n/server";

export async function generateMetadata() {
  const { t } = await getStaticI18n();
  return { title: t.meta.login };
}

export default async function LoginPage() {
  "use cache";
  cacheLife("staticPage");
  const { t } = await getStaticI18n();
  const copy = t.auth.login;
  return (
    <>
      <AuthHeading kicker={copy.kicker} title={copy.title} text={copy.text} />
      <LoginForm />
    </>
  );
}
