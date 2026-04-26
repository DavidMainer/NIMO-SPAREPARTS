export default function Privacy() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl sm:text-4xl font-serif font-bold mb-2">
        Privacy Policy
      </h1>
      <p className="text-sm text-muted-foreground mb-8">
        Last updated: April 26, 2026
      </p>

      <div className="prose prose-sm max-w-none space-y-6 text-foreground">
        <section>
          <h2 className="text-xl font-medium mb-2">1. Introduction</h2>
          <p className="text-muted-foreground leading-relaxed">
            NIMO Spareparts &amp; Automotives ("we", "us") respects your privacy and is
            committed to protecting your personal data. This policy explains how we
            collect, use, and safeguard your information when you use our website,
            place an order, or contact us.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-medium mb-2">2. Information we collect</h2>
          <ul className="list-disc pl-6 text-muted-foreground space-y-1">
            <li>Account details: name, email, password (hashed).</li>
            <li>Order information: shipping address, items purchased, total.</li>
            <li>Communications: messages sent via the order chat.</li>
            <li>
              Usage data: pages visited, session identifiers (used only for analytics
              and improving the experience).
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-medium mb-2">3. How we use your information</h2>
          <p className="text-muted-foreground leading-relaxed">
            We use your information to process orders, deliver products, respond to
            support requests, prevent fraud, and improve our services. We do not sell
            your personal information to third parties.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-medium mb-2">4. Data retention</h2>
          <p className="text-muted-foreground leading-relaxed">
            We retain your data for as long as your account is active or as needed to
            provide services and comply with legal obligations.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-medium mb-2">5. Your rights</h2>
          <p className="text-muted-foreground leading-relaxed">
            You may request access, correction, or deletion of your personal data at
            any time by contacting us at the phone numbers or email address listed in
            the footer of this site.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-medium mb-2">6. Contact</h2>
          <p className="text-muted-foreground leading-relaxed">
            For questions about this Privacy Policy, please reach out via the
            contact details in our footer.
          </p>
        </section>
      </div>
    </div>
  );
}
