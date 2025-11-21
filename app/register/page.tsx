// app/register/page.tsx
import AuthLayout from "../../components/AuthLayout";
import SignupModal from "../register/page"

export default function RegisterPage() {
  return (
    <AuthLayout title="Create your account ✨">
      <SignupModal />
    </AuthLayout>
  );
}
