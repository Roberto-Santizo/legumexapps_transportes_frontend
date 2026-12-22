import { ContainerYardBackground } from "@/features/auth/auth";
import { BrandLogo, CustomForm, FadeInUp, Title } from "@/features/shared/shared";
import type { FormEvent, ReactNode } from "react";

type Props = {
    title: string;
    subtitle: string;
    onSubmit: (e: FormEvent<HTMLFormElement>) => void;
    children: ReactNode;
};

/** Marco de las pantallas públicas: el formulario en una tarjeta sobre el patio de contenedores. */
export function AuthCardLayout({ title, subtitle, onSubmit, children }: Props) {
    return (
        <main className="relative flex min-h-screen w-full items-center justify-center px-5 py-10">
            <ContainerYardBackground />

            <div className="relative w-full max-w-md">
                <FadeInUp>
                    <div className="rounded-2xl shadow-2xl shadow-ink-deep/60">
                        <CustomForm onSubmit={onSubmit}>
                            <BrandLogo className="mx-auto w-40 sm:w-44" />

                            <div className="text-center">
                                <Title title={title} subtitle={subtitle} />
                            </div>

                            {children}
                        </CustomForm>
                    </div>
                </FadeInUp>
            </div>
        </main>
    );
}
