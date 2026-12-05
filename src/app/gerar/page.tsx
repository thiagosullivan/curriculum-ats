// src/app/gerar/page.tsx
import { GenerateForm } from "@/components/generate/GenerateForm";

export default function GerarPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-2 text-2xl font-semibold">Gerar currículo</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Cole a descrição da vaga e informe o título alvo. Vamos extrair os
        requisitos, comparar com seu perfil e, se houver gaps críticos,
        perguntar antes de finalizar.
      </p>
      <GenerateForm />
    </main>
  );
}
