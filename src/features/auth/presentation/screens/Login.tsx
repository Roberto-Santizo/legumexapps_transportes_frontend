import { AuthCardLayout, authProvider, login, MobileOnlyNotice, type LoginForm } from "@/features/auth/auth";
import { can, CustomFilledButton, PasswordFormField, TextFormField, useNotification } from "@/features/shared/shared";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AUTH_SESSION_QUERY_KEY } from "@/config/config";
import type { AppDispatch } from "@/config/store/store";

export function Login() {
  const dispatch = useDispatch<AppDispatch>();
  const queryClient = useQueryClient();
  const notification = useNotification();
  /** La cuenta es de piloto: el login fue válido, pero la web no le abre sesión. */
  const [mobileOnly, setMobileOnly] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>();

  const { mutate, isPending } = useMutation({
    mutationFn: (payload: LoginForm) => authProvider.login(payload),
    onMutate: () => setMobileOnly(false),
    onSuccess: (data) => {
      /** No se guarda el token: sin él no queda ninguna sesión web del piloto. */
      if (!can(data.user.role, 'webAccess')) {
        setMobileOnly(true);
        notification.warning("Los pilotos inician sesión desde la app móvil.");
        return;
      }

      dispatch(login(data));
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, data);
    },
    onError: (err) => {
      notification.error(err.message);
    }
  });

  const onSubmit = (data: LoginForm) => mutate(data);

  return (
    <AuthCardLayout
      title="Iniciar sesión"
      subtitle="LegumexApps Transportes"
      onSubmit={handleSubmit(onSubmit)}
    >
      {mobileOnly && (
        <MobileOnlyNotice
          title="Esta cuenta es de piloto."
          description="La web es para la administración de viajes y flota. Abre la app móvil de LegumexApps Transportes e inicia sesión ahí con el mismo correo y contraseña."
        />
      )}

      <TextFormField<LoginForm>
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

      <PasswordFormField<LoginForm>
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

      <CustomFilledButton
        label="Iniciar sesión"
        type="submit"
        fullWitdh
        disabled={isPending}
      />

      <p className="text-center text-sm text-ink-muted">
        ¿No tienes cuenta?{" "}
        <Link
          to="/register"
          className="font-medium text-ink underline underline-offset-4 transition-colors hover:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/20"
        >
          Crear cuenta
        </Link>
      </p>
    </AuthCardLayout>
  );
}
