import { CustomFilledButton, OTPFormField, TextFormField, useNotification } from "@/features/shared/shared";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { AuthCardLayout, authProvider, type ConfirmAccountForm } from "@/features/auth/auth";
import { useMutation } from "@tanstack/react-query";

export function ConfirmAccount() {
  const { success, error } = useNotification();
  const navigate = useNavigate();

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ConfirmAccountForm>();

  const { mutate, isPending } = useMutation({
    mutationFn: (payload: ConfirmAccountForm) => authProvider.confirmAccount(payload),
    onSuccess: (message) => {
      success(message);
      navigate('/login');
    },
    onError: (err) => {
      error(err.message);
    }
  });

  const onSubmit = (data: ConfirmAccountForm) => mutate(data);

  return (
    <AuthCardLayout
      title="Confirmar cuenta"
      subtitle="Ingresa el código de 6 dígitos que enviamos a tu correo. Vence en 10 minutos."
      onSubmit={handleSubmit(onSubmit)}
    >
      <TextFormField<ConfirmAccountForm>
        label="Correo"
        name="email"
        type="email"
        placeholder="nombre@legumex.com"
        register={register}
        errorMessage={errors.email?.message}
        validation={{
          required: "Ingresa tu correo",
          pattern: {
            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: "Ingresa un correo válido",
          },
        }}
      />

      <OTPFormField<ConfirmAccountForm>
        label="Código de confirmación"
        name="code"
        control={control}
        errorMessage={errors.code?.message}
        validation={{
          required: "Ingresa el código",
          minLength: {
            value: 6,
            message: "El código debe tener 6 dígitos",
          },
        }}
      />

      <CustomFilledButton
        label="Confirmar cuenta"
        type="submit"
        fullWitdh
        disabled={isPending}
      />

      <p className="text-center text-sm text-ink-muted">
        ¿No llegó el código?{" "}
        <Link
          to="/login"
          className="font-medium text-ink underline underline-offset-4 transition-colors hover:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/20"
        >
          Volver a iniciar sesión
        </Link>
      </p>
    </AuthCardLayout>
  );
}
