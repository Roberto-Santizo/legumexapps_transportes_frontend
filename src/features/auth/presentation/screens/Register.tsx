import { AuthCardLayout, authProvider, MobileOnlyNotice } from "@/features/auth/auth";
import { CustomFilledButton, PasswordFormField, SelectFormField, TextFormField, useNotification } from "@/features/shared/shared";
import { Link, useNavigate } from "react-router-dom";
import { RoleOptions } from "@/features/auth/auth";
import { useForm, useWatch } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import type { RegisterForm } from "@/features/auth/auth";

export function Register() {
  const { information, error } = useNotification();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    control,
    getValues,
    reset,
    formState: { errors },
  } = useForm<RegisterForm>();

  const isPilot = useWatch({ control, name: 'role' }) === 'pilot';

  const { mutate, isPending } = useMutation({
    mutationFn: (payload: RegisterForm) => authProvider.register(payload),
    onSuccess: (message) => {
      information(message);
      navigate('/confirmar-cuenta');
      reset();
    },
    onError: (err) => {
      error(err.message);
    }
  });

  /** El registro de piloto pide fotos de DPI y licencia: solo existe en la app móvil. */
  const onSubmit = (data: RegisterForm) => {
    if (data.role === 'pilot') return;

    mutate(data);
  };

  return (
    <AuthCardLayout
      title="Crear cuenta"
      subtitle="Registra tus datos para operar en LegumexApps."
      onSubmit={handleSubmit(onSubmit)}
    >
      <TextFormField<RegisterForm>
        label="Nombre"
        name="name"
        type="text"
        placeholder="Nombre y apellido"
        register={register}
        errorMessage={errors.name?.message}
        validation={{
          required: "Ingresa tu nombre",
          minLength: {
            value: 3,
            message: "El nombre debe tener al menos 3 caracteres",
          },
        }}
      />

      <TextFormField<RegisterForm>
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

      <SelectFormField<RegisterForm>
        label="Rol"
        name="role"
        options={RoleOptions}
        control={control}
        errorMessage={errors.role?.message}
        validation={{
          required: "Selecciona tu rol",
        }}
      />

      {isPilot && (
        <MobileOnlyNotice
          title="Los pilotos se registran desde la app móvil."
          description="Descarga la app de LegumexApps Transportes: ahí creas tu cuenta con tu DPI y tu licencia, y desde ahí inicias sesión. La web no admite cuentas de piloto."
        />
      )}

      <PasswordFormField<RegisterForm>
        label="Contraseña"
        name="password"
        placeholder="Tu contraseña"
        register={register}
        errorMessage={errors.password?.message}
        validation={{
          required: "Ingresa tu contraseña",
          minLength: {
            value: 6,
            message: "La contraseña debe tener al menos 6 caracteres",
          },
        }}
      />

      <PasswordFormField<RegisterForm>
        label="Confirmar contraseña"
        name="password_confirmation"
        placeholder="Repite tu contraseña"
        register={register}
        errorMessage={errors.password_confirmation?.message}
        validation={{
          required: "Confirma tu contraseña",
          validate: (value) =>
            value === getValues("password") ||
            "Las contraseñas no coinciden",
        }}
      />

      <CustomFilledButton
        label="Crear cuenta"
        type="submit"
        fullWitdh
        disabled={isPending || isPilot}
      />

      <p className="text-center text-sm text-ink-muted">
        ¿Ya tienes cuenta?{" "}
        <Link
          to="/login"
          className="font-medium text-ink underline underline-offset-4 transition-colors hover:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/20"
        >
          Iniciar sesión
        </Link>
      </p>
    </AuthCardLayout>
  );
}
