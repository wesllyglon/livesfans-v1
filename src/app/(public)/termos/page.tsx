export default function TermosPage() {
  return (
    <article className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <header className="space-y-2 border-b border-[#EAE7F1] pb-6">
        <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#171421]">
          Termos de Uso — LivesFans
        </h1>
        <p className="text-sm text-[#777386]">Versão 1.0.0 • Exclusivo 18+</p>
      </header>

      <section className="space-y-3 text-sm leading-relaxed text-[#171421]">
        <h2 className="font-[family-name:var(--font-poppins)] text-lg font-semibold">
          1. Elegibilidade e Maioridade (18+)
        </h2>
        <p className="text-[#777386]">
          O acesso ao LivesFans é estritamente proibido para menores de 18 anos.
          Ao criar uma conta, o usuário declara sob as penas da lei possuir
          idade igual ou superior a 18 anos e fornecer data de nascimento
          verdadeira.
        </p>
      </section>

      <section className="space-y-3 text-sm leading-relaxed text-[#171421]">
        <h2 className="font-[family-name:var(--font-poppins)] text-lg font-semibold">
          2. Natureza das Transmissões e Prévias
        </h2>
        <p className="text-[#777386]">
          A plataforma disponibiliza acesso a transmissões externas devidamente
          autorizadas pelos titulares dos direitos. Cada usuário autenticado tem
          direito a uma única prévia gratuita de até 60 segundos por transmissão
          antes da contratação individual.
        </p>
      </section>

      <section
        id="reembolso"
        className="space-y-3 text-sm leading-relaxed text-[#171421]"
      >
        <h2 className="font-[family-name:var(--font-poppins)] text-lg font-semibold">
          3. Política de Assinaturas e Reembolso
        </h2>
        <p className="text-[#777386]">
          Cada assinatura é individual por transmissão e possui validade
          definida (24h, 7 dias, 30 dias ou recorrente mensal, conforme oferta).
          O acesso é liberado somente após confirmação oficial do provedor de
          pagamento (Mercado Pago ou Stripe). Solicitações de reembolso são
          analisadas conforme a legislação aplicável e registros de acesso.
        </p>
      </section>
    </article>
  );
}
