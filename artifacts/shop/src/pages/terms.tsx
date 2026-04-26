export default function Terms() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl sm:text-4xl font-serif font-bold mb-2">
        Terms of Service
      </h1>
      <p className="text-sm text-muted-foreground mb-8">
        Last updated: April 26, 2026
      </p>

      <div className="prose prose-sm max-w-none space-y-6 text-foreground">
        <section>
          <h2 className="text-xl font-medium mb-2">1. Acceptance of terms</h2>
          <p className="text-muted-foreground leading-relaxed">
            By accessing or using NIMO Spareparts &amp; Automotives, you agree to be
            bound by these Terms. If you do not agree, please do not use the site.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-medium mb-2">2. Accounts</h2>
          <p className="text-muted-foreground leading-relaxed">
            You are responsible for maintaining the confidentiality of your
            credentials and for all activities that occur under your account. Notify
            us immediately of any unauthorized use.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-medium mb-2">3. Orders &amp; payment</h2>
          <p className="text-muted-foreground leading-relaxed">
            All orders are subject to availability and confirmation. Prices are
            displayed in USD unless otherwise noted. We reserve the right to
            cancel any order at our discretion.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-medium mb-2">4. Shipping &amp; returns</h2>
          <p className="text-muted-foreground leading-relaxed">
            Estimated delivery times are provided in good faith but are not
            guaranteed. Returns are accepted within 14 days of delivery for
            unopened, unused items. Contact us before initiating a return.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-medium mb-2">5. Limitation of liability</h2>
          <p className="text-muted-foreground leading-relaxed">
            To the maximum extent permitted by law, NIMO Spareparts &amp; Automotives
            shall not be liable for any indirect, incidental, or consequential
            damages arising out of your use of the site or products purchased.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-medium mb-2">6. Changes to these terms</h2>
          <p className="text-muted-foreground leading-relaxed">
            We may update these Terms from time to time. Continued use of the site
            after changes indicates your acceptance of the revised Terms.
          </p>
        </section>
      </div>
    </div>
  );
}
