/**
 * PT08.5 system-mail copy.
 *
 * The keys of MAIL_COPY are the translation resources, not a second supported-
 * language registry. The G4-adjacent test compares them with src/i18n.ts.
 * Invalid request locales fall back defensively to English.
 */
const MAIL_COPY = {
  de: {
    consumerOrder: {
      subject: 'Ihre Bestellanfrage ist eingegangen',
      title: 'Ihre Bestellanfrage ist eingegangen',
      greeting: 'Hallo',
      received:
        'vielen Dank für Ihre Bestellanfrage. Wir haben sie erhalten und melden uns mit Preis-, Versand- und Zahlungsdetails bei Ihnen.',
      details: 'Ihre Angaben',
      reference: 'Vorgangsnummer',
      product: 'Produkt',
      variant: 'Variante',
      quantity: 'Menge',
      quantityAdvice: 'Mehr – bitte beraten',
      notPurchase:
        'Dies ist eine Bestellanfrage, kein Kaufvertrag und keine Zahlung. Preis, Verfügbarkeit und Lieferung bestätigen wir separat.',
      regards: 'Mit freundlichen Grüßen',
      team: 'Ihr PolarisDX Team',
    },
    support: {
      subject: 'Ihre Support-Anfrage wurde empfangen',
      title: 'Ihre Support-Anfrage wurde empfangen',
      greeting: 'Hallo',
      received:
        'vielen Dank für Ihre Support-Anfrage. Wir haben Ihre Nachricht erhalten und melden uns schnellstmöglich bei Ihnen.',
      details: 'Ihre Angaben',
      issueType: 'Problemtyp',
      subjectLabel: 'Betreff',
      regards: 'Mit freundlichen Grüßen',
      team: 'Das PolarisDX Support-Team',
    },
    roi: {
      subject: 'Ihr IglooPro ROI-Report',
      title: 'Ihr IglooPro ROI-Report',
      subtitle: 'Point-of-Care-Diagnostik · PolarisDX',
      introAttachment:
        'Vielen Dank für Ihr Interesse. Auf Basis Ihrer Eingaben haben wir Ihre persönliche Beispielrechnung erstellt; der Report ist auch als PDF beigefügt.',
      introNoAttachment:
        'Vielen Dank für Ihr Interesse. Auf Basis Ihrer Eingaben haben wir Ihre persönliche Beispielrechnung erstellt.',
      inputs: 'Ihre Eingaben',
      results: 'Ihr Ergebnis (Beispielrechnung)',
      cta: 'Beratung buchen',
      disclaimer:
        'Unverbindliche Beispielrechnung auf Basis Ihrer Eingaben. Keine Zusage von Umsatz oder Gewinn — Ergebnisse hängen von Ihren individuellen Praxiswerten ab.',
      practice: 'Praxis',
      area: 'Fachrichtung',
      tests: 'Tests pro Monat',
      price: 'Preis pro Test',
      material: 'Materialkosten pro Test',
      minutes: 'Minuten pro Test',
      staff: 'Personalkosten pro Stunde',
      investment: 'Geräteinvestition',
      month: 'Deckungsbeitrag / Monat',
      revenue: 'Selbstzahler-Umsatz / Monat',
      year: 'Deckungsbeitrag / Jahr',
      perTest: 'Deckungsbeitrag je Test',
      payback: 'Amortisation',
      months: 'Monate',
    },
    polarisOnePreorder: {
      subject: 'Eingang Ihrer Vorbestellung Polaris One – {{reference}}',
      title: 'Eingang Ihrer Vorbestellung Polaris One',
      greeting: 'Guten Tag {{name}},',
      received:
        'vielen Dank für Ihre Vorbestellung. Sie ist am {{date}} um {{time}} Uhr bei uns eingegangen.',
      details: 'Ihre Vorbestellung',
      reference: 'Vorbestellnummer',
      quantity: 'Polaris One, Anzahl',
      tier: 'Gewählte Stufe',
      tierStandard:
        '{{deposit}} Anzahlung · {{onDelivery}} bei Lieferung · Endpreis {{total}} (je Gerät)',
      tierList: 'Ohne Anzahlung · {{total}} bei Lieferung (je Gerät)',
      tierPrepay: '{{deposit}} Vorauszahlung · Endpreis {{total}} (je Gerät)',
      depositTotal: 'Anzahlung gesamt',
      deliveryTotal: 'Bei Lieferung gesamt',
      grandTotal: 'Endpreis gesamt',
      vat: 'Alle Beträge zzgl. USt.',
      contact: 'Ihre Angaben',
      organization: 'Praxis / Firma',
      name: 'Ansprechperson',
      address: 'Anschrift',
      phone: 'Telefon',
      message: 'Nachricht',
      confirmations:
        'Ihre Bestätigungen: verbindliche Vorbestellung (Fassung {{bindingVersion}}), Datenschutzhinweise gelesen (Fassung {{consentVersion}}).',
      notAcceptance:
        'Diese E-Mail bestätigt den Eingang Ihrer Vorbestellung; sie ist noch keine Annahme. Der Vertrag kommt mit unserer Auftragsbestätigung zustande.',
      delivery:
        'Die Auslieferung erfolgt voraussichtlich ab Anfang Q2 2027; dieser Termin ist unverbindlich.',
      terms: 'Es gelten unsere AGB. Datenschutzhinweise: {{privacyUrl}}.',
      questions: 'Bei Fragen antworten Sie einfach auf diese E-Mail.',
      regards: 'Mit freundlichen Grüßen',
      team: 'Ihr PolarisDX Team',
    },
  },
  en: {
    consumerOrder: {
      subject: 'Your order enquiry has been received',
      title: 'Your order enquiry has been received',
      greeting: 'Hello',
      received:
        'thank you for your order enquiry. We have received it and will get back to you with price, shipping and payment details.',
      details: 'Your details',
      reference: 'Reference number',
      product: 'Product',
      variant: 'Variant',
      quantity: 'Quantity',
      quantityAdvice: 'More – please advise',
      notPurchase:
        'This is an order enquiry, not a purchase contract and not a payment. Price, availability and delivery are confirmed separately.',
      regards: 'Kind regards',
      team: 'Your PolarisDX team',
    },
    support: {
      subject: 'Your support request has been received',
      title: 'Your support request has been received',
      greeting: 'Hello',
      received:
        'Thank you for your support request. We have received your message and will get back to you as soon as possible.',
      details: 'Your details',
      issueType: 'Issue type',
      subjectLabel: 'Subject',
      regards: 'Kind regards',
      team: 'The PolarisDX Support Team',
    },
    roi: {
      subject: 'Your IglooPro ROI report',
      title: 'Your IglooPro ROI report',
      subtitle: 'Point-of-care diagnostics · PolarisDX',
      introAttachment:
        'Thank you for your interest. We have prepared your personal example calculation from your inputs; the report is also attached as a PDF.',
      introNoAttachment:
        'Thank you for your interest. We have prepared your personal example calculation from your inputs.',
      inputs: 'Your inputs',
      results: 'Your result (example calculation)',
      cta: 'Book a consultation',
      disclaimer:
        'Non-binding example calculation based on your inputs. No revenue or profit is guaranteed — results depend on your individual practice figures.',
      practice: 'Practice',
      area: 'Specialty',
      tests: 'Tests per month',
      price: 'Price per test',
      material: 'Material cost per test',
      minutes: 'Minutes per test',
      staff: 'Staff cost per hour',
      investment: 'Equipment investment',
      month: 'Contribution margin / month',
      revenue: 'Self-pay revenue / month',
      year: 'Contribution margin / year',
      perTest: 'Contribution margin per test',
      payback: 'Payback period',
      months: 'months',
    },
    polarisOnePreorder: {
      subject: 'We have received your Polaris One pre-order – {{reference}}',
      title: 'We have received your Polaris One pre-order',
      greeting: 'Dear {{name}},',
      received:
        'Thank you for your pre-order. We received it on {{date}} at {{time}} (German time).',
      details: 'Your pre-order',
      reference: 'Pre-order number',
      quantity: 'Polaris One, quantity',
      tier: 'Selected tier',
      tierStandard:
        '{{deposit}} deposit · {{onDelivery}} on delivery · final price {{total}} (per device)',
      tierList: 'No deposit · {{total}} on delivery (per device)',
      tierPrepay: '{{deposit}} prepayment · final price {{total}} (per device)',
      depositTotal: 'Total deposit',
      deliveryTotal: 'Total on delivery',
      grandTotal: 'Total final price',
      vat: 'All amounts plus VAT.',
      contact: 'Your details',
      organization: 'Practice / company',
      name: 'Contact person',
      address: 'Address',
      phone: 'Phone',
      message: 'Message',
      confirmations:
        'Your confirmations: binding pre-order (version {{bindingVersion}}), privacy notice read (version {{consentVersion}}).',
      notAcceptance:
        'This email confirms receipt of your pre-order; it is not yet an acceptance. The contract is concluded with our order confirmation.',
      delivery: 'Delivery is expected from the beginning of Q2 2027; this date is not binding.',
      terms: 'Our General Terms and Conditions apply. Privacy notice: {{privacyUrl}}.',
      questions: 'If you have any questions, simply reply to this email.',
      regards: 'Kind regards',
      team: 'Your PolarisDX team',
    },
  },
  pl: {
    consumerOrder: {
      subject: 'Otrzymaliśmy Twoje zapytanie o zamówienie',
      title: 'Otrzymaliśmy Twoje zapytanie o zamówienie',
      greeting: 'Dzień dobry',
      received:
        'dziękujemy za zapytanie o zamówienie. Otrzymaliśmy je i skontaktujemy się z Tobą, podając cenę oraz szczegóły wysyłki i płatności.',
      details: 'Twoje dane',
      reference: 'Numer sprawy',
      product: 'Produkt',
      variant: 'Wariant',
      quantity: 'Ilość',
      quantityAdvice: 'Więcej – proszę o poradę',
      notPurchase:
        'To jest zapytanie o zamówienie, a nie umowa kupna ani płatność. Cenę, dostępność i dostawę potwierdzamy osobno.',
      regards: 'Z poważaniem',
      team: 'Zespół PolarisDX',
    },
    support: {
      subject: 'Otrzymaliśmy Twoje zgłoszenie do pomocy technicznej',
      title: 'Otrzymaliśmy Twoje zgłoszenie do pomocy technicznej',
      greeting: 'Dzień dobry',
      received:
        'Dziękujemy za zgłoszenie. Otrzymaliśmy Twoją wiadomość i odpowiemy tak szybko, jak to możliwe.',
      details: 'Twoje dane',
      issueType: 'Rodzaj problemu',
      subjectLabel: 'Temat',
      regards: 'Z poważaniem',
      team: 'Zespół wsparcia PolarisDX',
    },
    roi: {
      subject: 'Twój raport ROI IglooPro',
      title: 'Twój raport ROI IglooPro',
      subtitle: 'Diagnostyka przyłóżkowa · PolarisDX',
      introAttachment:
        'Dziękujemy za zainteresowanie. Na podstawie podanych danych przygotowaliśmy indywidualną kalkulację przykładową; raport dołączono również jako PDF.',
      introNoAttachment:
        'Dziękujemy za zainteresowanie. Na podstawie podanych danych przygotowaliśmy indywidualną kalkulację przykładową.',
      inputs: 'Twoje dane wejściowe',
      results: 'Twój wynik (kalkulacja przykładowa)',
      cta: 'Umów konsultację',
      disclaimer:
        'Niewiążąca kalkulacja przykładowa na podstawie podanych danych. Nie stanowi gwarancji przychodu ani zysku — wyniki zależą od indywidualnych wartości praktyki.',
      practice: 'Praktyka',
      area: 'Specjalizacja',
      tests: 'Testy miesięcznie',
      price: 'Cena za test',
      material: 'Koszt materiałów na test',
      minutes: 'Minuty na test',
      staff: 'Koszt personelu na godzinę',
      investment: 'Inwestycja w urządzenie',
      month: 'Marża pokrycia / miesiąc',
      revenue: 'Przychód od pacjentów prywatnych / miesiąc',
      year: 'Marża pokrycia / rok',
      perTest: 'Marża pokrycia na test',
      payback: 'Okres zwrotu',
      months: 'miesiące',
    },
    polarisOnePreorder: {
      subject: 'Otrzymaliśmy Państwa zamówienie przedpremierowe Polaris One – {{reference}}',
      title: 'Otrzymaliśmy Państwa zamówienie przedpremierowe Polaris One',
      greeting: 'Dzień dobry {{name}},',
      received:
        'dziękujemy za zamówienie przedpremierowe. Wpłynęło ono do nas {{date}} o godz. {{time}} (czasu niemieckiego).',
      details: 'Państwa zamówienie przedpremierowe',
      reference: 'Numer zamówienia przedpremierowego',
      quantity: 'Polaris One, liczba urządzeń',
      tier: 'Wybrany wariant',
      tierStandard:
        '{{deposit}} zaliczki · {{onDelivery}} przy dostawie · cena końcowa {{total}} (za urządzenie)',
      tierList: 'Bez zaliczki · {{total}} przy dostawie (za urządzenie)',
      tierPrepay: '{{deposit}} przedpłaty · cena końcowa {{total}} (za urządzenie)',
      depositTotal: 'Zaliczka łącznie',
      deliveryTotal: 'Przy dostawie łącznie',
      grandTotal: 'Cena końcowa łącznie',
      vat: 'Do wszystkich kwot należy doliczyć VAT.',
      contact: 'Państwa dane',
      organization: 'Gabinet / firma',
      name: 'Osoba kontaktowa',
      address: 'Adres',
      phone: 'Telefon',
      message: 'Wiadomość',
      confirmations:
        'Państwa potwierdzenia: wiążące zamówienie przedpremierowe (wersja {{bindingVersion}}), zapoznanie się z informacjami o ochronie danych (wersja {{consentVersion}}).',
      notAcceptance:
        'Ta wiadomość potwierdza otrzymanie Państwa zamówienia przedpremierowego; nie stanowi jeszcze jego przyjęcia. Umowa zostaje zawarta z chwilą naszego potwierdzenia zamówienia.',
      delivery:
        'Dostawa przewidywana jest od początku II kwartału 2027 r.; termin ten nie jest wiążący.',
      terms: 'Obowiązują nasze Ogólne Warunki Handlowe. Ochrona danych: {{privacyUrl}}.',
      questions: 'W razie pytań wystarczy odpowiedzieć na tę wiadomość.',
      regards: 'Z poważaniem',
      team: 'Zespół PolarisDX',
    },
  },
  fr: {
    consumerOrder: {
      subject: 'Votre demande de commande a bien été reçue',
      title: 'Votre demande de commande a bien été reçue',
      greeting: 'Bonjour',
      received:
        "merci pour votre demande de commande. Nous l'avons bien reçue et reviendrons vers vous avec le prix ainsi que les détails de livraison et de paiement.",
      details: 'Vos informations',
      reference: 'Numéro de dossier',
      product: 'Produit',
      variant: 'Variante',
      quantity: 'Quantité',
      quantityAdvice: 'Plus – merci de nous conseiller',
      notPurchase:
        "Il s'agit d'une demande de commande, non d'un contrat de vente ni d'un paiement. Le prix, la disponibilité et la livraison sont confirmés séparément.",
      regards: 'Cordialement',
      team: 'Votre équipe PolarisDX',
    },
    support: {
      subject: 'Votre demande d’assistance a bien été reçue',
      title: 'Votre demande d’assistance a bien été reçue',
      greeting: 'Bonjour',
      received:
        'Merci pour votre demande d’assistance. Nous avons reçu votre message et vous répondrons dans les meilleurs délais.',
      details: 'Vos informations',
      issueType: 'Type de problème',
      subjectLabel: 'Objet',
      regards: 'Cordialement',
      team: 'L’équipe d’assistance PolarisDX',
    },
    roi: {
      subject: 'Votre rapport ROI IglooPro',
      title: 'Votre rapport ROI IglooPro',
      subtitle: 'Diagnostic au point de service · PolarisDX',
      introAttachment:
        'Merci pour votre intérêt. Nous avons préparé votre simulation personnalisée à partir de vos données ; le rapport est également joint au format PDF.',
      introNoAttachment:
        'Merci pour votre intérêt. Nous avons préparé votre simulation personnalisée à partir de vos données.',
      inputs: 'Vos données',
      results: 'Votre résultat (simulation)',
      cta: 'Réserver une consultation',
      disclaimer:
        'Simulation indicative fondée sur vos données. Aucun chiffre d’affaires ni bénéfice n’est garanti — les résultats dépendent des valeurs propres à votre cabinet.',
      practice: 'Cabinet',
      area: 'Spécialité',
      tests: 'Tests par mois',
      price: 'Prix par test',
      material: 'Coût du matériel par test',
      minutes: 'Minutes par test',
      staff: 'Coût du personnel par heure',
      investment: 'Investissement matériel',
      month: 'Marge contributive / mois',
      revenue: 'Chiffre d’affaires patients privés / mois',
      year: 'Marge contributive / an',
      perTest: 'Marge contributive par test',
      payback: 'Amortissement',
      months: 'mois',
    },
    polarisOnePreorder: {
      subject: 'Nous avons bien reçu votre précommande Polaris One – {{reference}}',
      title: 'Nous avons bien reçu votre précommande Polaris One',
      greeting: 'Bonjour {{name}},',
      received:
        'Nous vous remercions de votre précommande. Nous l’avons reçue le {{date}} à {{time}} (heure allemande).',
      details: 'Votre précommande',
      reference: 'Numéro de précommande',
      quantity: 'Polaris One, quantité',
      tier: 'Palier choisi',
      tierStandard:
        '{{deposit}} d’acompte · {{onDelivery}} à la livraison · prix final {{total}} (par appareil)',
      tierList: 'Sans acompte · {{total}} à la livraison (par appareil)',
      tierPrepay: '{{deposit}} de paiement anticipé · prix final {{total}} (par appareil)',
      depositTotal: 'Acompte total',
      deliveryTotal: 'Total à la livraison',
      grandTotal: 'Prix final total',
      vat: 'Tous les montants s’entendent hors TVA.',
      contact: 'Vos informations',
      organization: 'Cabinet / entreprise',
      name: 'Personne de contact',
      address: 'Adresse',
      phone: 'Téléphone',
      message: 'Message',
      confirmations:
        'Vos confirmations : précommande ferme (version {{bindingVersion}}), informations sur la protection des données lues (version {{consentVersion}}).',
      notAcceptance:
        'Cet e-mail confirme la réception de votre précommande ; il ne constitue pas encore une acceptation. Le contrat est conclu par notre confirmation de commande.',
      delivery:
        'La livraison est prévue à partir du début du deuxième trimestre 2027 ; cette date est donnée à titre indicatif.',
      terms:
        'Nos Conditions Générales de Vente s’appliquent. Protection des données : {{privacyUrl}}.',
      questions: 'Pour toute question, il vous suffit de répondre à cet e-mail.',
      regards: 'Cordialement',
      team: 'Votre équipe PolarisDX',
    },
  },
  it: {
    consumerOrder: {
      subject: "Abbiamo ricevuto la tua richiesta d'ordine",
      title: "Abbiamo ricevuto la tua richiesta d'ordine",
      greeting: 'Salve',
      received:
        "grazie per la tua richiesta d'ordine. L'abbiamo ricevuta e ti risponderemo con prezzo, spedizione e dettagli di pagamento.",
      details: 'I tuoi dati',
      reference: 'Numero di pratica',
      product: 'Prodotto',
      variant: 'Variante',
      quantity: 'Quantità',
      quantityAdvice: 'Di più – chiedo consiglio',
      notPurchase:
        "Questa è una richiesta d'ordine, non un contratto di acquisto né un pagamento. Prezzo, disponibilità e consegna vengono confermati separatamente.",
      regards: 'Cordiali saluti',
      team: 'Il team PolarisDX',
    },
    support: {
      subject: 'La tua richiesta di assistenza è stata ricevuta',
      title: 'La tua richiesta di assistenza è stata ricevuta',
      greeting: 'Buongiorno',
      received:
        'Grazie per la richiesta di assistenza. Abbiamo ricevuto il messaggio e ti risponderemo al più presto.',
      details: 'I tuoi dati',
      issueType: 'Tipo di problema',
      subjectLabel: 'Oggetto',
      regards: 'Cordiali saluti',
      team: 'Il team di assistenza PolarisDX',
    },
    roi: {
      subject: 'Il tuo report ROI IglooPro',
      title: 'Il tuo report ROI IglooPro',
      subtitle: 'Diagnostica point-of-care · PolarisDX',
      introAttachment:
        'Grazie per l’interesse. Abbiamo preparato il calcolo esemplificativo personale in base ai dati inseriti; il report è allegato anche in PDF.',
      introNoAttachment:
        'Grazie per l’interesse. Abbiamo preparato il calcolo esemplificativo personale in base ai dati inseriti.',
      inputs: 'I tuoi dati',
      results: 'Il tuo risultato (calcolo esemplificativo)',
      cta: 'Prenota una consulenza',
      disclaimer:
        'Calcolo esemplificativo non vincolante basato sui dati inseriti. Non garantisce ricavi o profitti — i risultati dipendono dai valori specifici dello studio.',
      practice: 'Studio',
      area: 'Specializzazione',
      tests: 'Test al mese',
      price: 'Prezzo per test',
      material: 'Costo del materiale per test',
      minutes: 'Minuti per test',
      staff: 'Costo del personale per ora',
      investment: 'Investimento in apparecchiatura',
      month: 'Margine di contribuzione / mese',
      revenue: 'Ricavi da pazienti privati / mese',
      year: 'Margine di contribuzione / anno',
      perTest: 'Margine di contribuzione per test',
      payback: 'Ammortamento',
      months: 'mesi',
    },
    polarisOnePreorder: {
      subject: 'Abbiamo ricevuto il suo preordine Polaris One – {{reference}}',
      title: 'Abbiamo ricevuto il suo preordine Polaris One',
      greeting: 'Gentile {{name}},',
      received:
        'La ringraziamo per il suo preordine, che abbiamo ricevuto il {{date}} alle ore {{time}} (ora tedesca).',
      details: 'Il suo preordine',
      reference: 'Numero di preordine',
      quantity: 'Polaris One, quantità',
      tier: 'Fascia scelta',
      tierStandard:
        '{{deposit}} di acconto · {{onDelivery}} alla consegna · prezzo finale {{total}} (per dispositivo)',
      tierList: 'Senza acconto · {{total}} alla consegna (per dispositivo)',
      tierPrepay: '{{deposit}} di pagamento anticipato · prezzo finale {{total}} (per dispositivo)',
      depositTotal: 'Acconto totale',
      deliveryTotal: 'Totale alla consegna',
      grandTotal: 'Prezzo finale totale',
      vat: 'Tutti gli importi si intendono IVA esclusa.',
      contact: 'I suoi dati',
      organization: 'Studio / azienda',
      name: 'Referente',
      address: 'Indirizzo',
      phone: 'Telefono',
      message: 'Messaggio',
      confirmations:
        'Le sue conferme: preordine vincolante (versione {{bindingVersion}}), informativa sulla privacy letta (versione {{consentVersion}}).',
      notAcceptance:
        'Questa e-mail conferma la ricezione del suo preordine; non costituisce ancora un’accettazione. Il contratto si conclude con la nostra conferma d’ordine.',
      delivery:
        'La consegna è prevista a partire dall’inizio del secondo trimestre 2027; questa data non è vincolante.',
      terms:
        'Si applicano le nostre Condizioni Generali di Contratto. Informativa sulla privacy: {{privacyUrl}}.',
      questions: 'Per qualsiasi domanda può semplicemente rispondere a questa e-mail.',
      regards: 'Cordiali saluti',
      team: 'Il team PolarisDX',
    },
  },
  es: {
    consumerOrder: {
      subject: 'Hemos recibido su solicitud de pedido',
      title: 'Hemos recibido su solicitud de pedido',
      greeting: 'Hola',
      received:
        'gracias por su solicitud de pedido. La hemos recibido y nos pondremos en contacto con usted con el precio y los detalles de envío y pago.',
      details: 'Sus datos',
      reference: 'Número de expediente',
      product: 'Producto',
      variant: 'Variante',
      quantity: 'Cantidad',
      quantityAdvice: 'Más – solicito asesoramiento',
      notPurchase:
        'Esto es una solicitud de pedido, no un contrato de compra ni un pago. El precio, la disponibilidad y la entrega se confirman por separado.',
      regards: 'Atentamente',
      team: 'Su equipo de PolarisDX',
    },
    support: {
      subject: 'Hemos recibido su solicitud de asistencia',
      title: 'Hemos recibido su solicitud de asistencia',
      greeting: 'Hola',
      received:
        'Gracias por su solicitud de asistencia. Hemos recibido su mensaje y responderemos lo antes posible.',
      details: 'Sus datos',
      issueType: 'Tipo de problema',
      subjectLabel: 'Asunto',
      regards: 'Atentamente',
      team: 'El equipo de asistencia de PolarisDX',
    },
    roi: {
      subject: 'Su informe de ROI de IglooPro',
      title: 'Su informe de ROI de IglooPro',
      subtitle: 'Diagnóstico en el punto de atención · PolarisDX',
      introAttachment:
        'Gracias por su interés. Hemos preparado su cálculo de ejemplo personalizado a partir de los datos introducidos; el informe también se adjunta en PDF.',
      introNoAttachment:
        'Gracias por su interés. Hemos preparado su cálculo de ejemplo personalizado a partir de los datos introducidos.',
      inputs: 'Sus datos',
      results: 'Su resultado (cálculo de ejemplo)',
      cta: 'Reservar una consulta',
      disclaimer:
        'Cálculo de ejemplo no vinculante basado en sus datos. No garantiza ingresos ni beneficios — los resultados dependen de los valores individuales de su consulta.',
      practice: 'Consulta',
      area: 'Especialidad',
      tests: 'Pruebas al mes',
      price: 'Precio por prueba',
      material: 'Coste de material por prueba',
      minutes: 'Minutos por prueba',
      staff: 'Coste de personal por hora',
      investment: 'Inversión en equipo',
      month: 'Margen de contribución / mes',
      revenue: 'Ingresos de pacientes privados / mes',
      year: 'Margen de contribución / año',
      perTest: 'Margen de contribución por prueba',
      payback: 'Amortización',
      months: 'meses',
    },
    polarisOnePreorder: {
      subject: 'Hemos recibido su pedido anticipado de Polaris One – {{reference}}',
      title: 'Hemos recibido su pedido anticipado de Polaris One',
      greeting: 'Estimado/a {{name}}:',
      received:
        'Le agradecemos su pedido anticipado. Lo recibimos el {{date}} a las {{time}} (hora alemana).',
      details: 'Su pedido anticipado',
      reference: 'Número de pedido anticipado',
      quantity: 'Polaris One, cantidad',
      tier: 'Tramo elegido',
      tierStandard:
        '{{deposit}} de anticipo · {{onDelivery}} a la entrega · precio final {{total}} (por equipo)',
      tierList: 'Sin anticipo · {{total}} a la entrega (por equipo)',
      tierPrepay: '{{deposit}} de pago anticipado · precio final {{total}} (por equipo)',
      depositTotal: 'Anticipo total',
      deliveryTotal: 'Total a la entrega',
      grandTotal: 'Precio final total',
      vat: 'Todos los importes más IVA.',
      contact: 'Sus datos',
      organization: 'Consulta / empresa',
      name: 'Persona de contacto',
      address: 'Dirección',
      phone: 'Teléfono',
      message: 'Mensaje',
      confirmations:
        'Sus confirmaciones: pedido anticipado vinculante (versión {{bindingVersion}}), información sobre protección de datos leída (versión {{consentVersion}}).',
      notAcceptance:
        'Este correo electrónico confirma la recepción de su pedido anticipado; todavía no constituye una aceptación. El contrato se celebra con nuestra confirmación de pedido.',
      delivery:
        'La entrega está prevista a partir de principios del segundo trimestre de 2027; esta fecha no es vinculante.',
      terms:
        'Se aplican nuestros Términos y Condiciones Generales. Protección de datos: {{privacyUrl}}.',
      questions: 'Si tiene alguna pregunta, responda simplemente a este correo electrónico.',
      regards: 'Atentamente',
      team: 'Su equipo de PolarisDX',
    },
  },
  pt: {
    consumerOrder: {
      subject: 'Recebemos o seu pedido de encomenda',
      title: 'Recebemos o seu pedido de encomenda',
      greeting: 'Olá',
      received:
        'obrigado pelo seu pedido de encomenda. Recebemo-lo e entraremos em contacto consigo com o preço e os detalhes de envio e pagamento.',
      details: 'Os seus dados',
      reference: 'Número de processo',
      product: 'Produto',
      variant: 'Variante',
      quantity: 'Quantidade',
      quantityAdvice: 'Mais – peço aconselhamento',
      notPurchase:
        'Isto é um pedido de encomenda, não um contrato de compra nem um pagamento. O preço, a disponibilidade e a entrega são confirmados separadamente.',
      regards: 'Com os melhores cumprimentos',
      team: 'A sua equipa PolarisDX',
    },
    support: {
      subject: 'Recebemos o seu pedido de suporte',
      title: 'Recebemos o seu pedido de suporte',
      greeting: 'Olá',
      received:
        'Obrigado pelo seu pedido de suporte. Recebemos a sua mensagem e responderemos o mais rapidamente possível.',
      details: 'Os seus dados',
      issueType: 'Tipo de problema',
      subjectLabel: 'Assunto',
      regards: 'Com os melhores cumprimentos',
      team: 'A equipa de suporte PolarisDX',
    },
    roi: {
      subject: 'O seu relatório de ROI IglooPro',
      title: 'O seu relatório de ROI IglooPro',
      subtitle: 'Diagnóstico no local de prestação de cuidados · PolarisDX',
      introAttachment:
        'Obrigado pelo seu interesse. Preparámos o seu cálculo exemplificativo personalizado com base nos dados introduzidos; o relatório segue também em PDF.',
      introNoAttachment:
        'Obrigado pelo seu interesse. Preparámos o seu cálculo exemplificativo personalizado com base nos dados introduzidos.',
      inputs: 'Os seus dados',
      results: 'O seu resultado (cálculo exemplificativo)',
      cta: 'Marcar uma consulta',
      disclaimer:
        'Cálculo exemplificativo não vinculativo baseado nos seus dados. Não garante receitas nem lucros — os resultados dependem dos valores individuais da sua prática.',
      practice: 'Prática',
      area: 'Especialidade',
      tests: 'Testes por mês',
      price: 'Preço por teste',
      material: 'Custo de material por teste',
      minutes: 'Minutos por teste',
      staff: 'Custo de pessoal por hora',
      investment: 'Investimento em equipamento',
      month: 'Margem de contribuição / mês',
      revenue: 'Receita de pacientes particulares / mês',
      year: 'Margem de contribuição / ano',
      perTest: 'Margem de contribuição por teste',
      payback: 'Amortização',
      months: 'meses',
    },
    polarisOnePreorder: {
      subject: 'Recebemos a sua pré-encomenda Polaris One – {{reference}}',
      title: 'Recebemos a sua pré-encomenda Polaris One',
      greeting: 'Caro(a) {{name}},',
      received:
        'Agradecemos a sua pré-encomenda. Recebemo-la a {{date}}, às {{time}} (hora alemã).',
      details: 'A sua pré-encomenda',
      reference: 'Número da pré-encomenda',
      quantity: 'Polaris One, quantidade',
      tier: 'Escalão escolhido',
      tierStandard:
        '{{deposit}} de adiantamento · {{onDelivery}} na entrega · preço final {{total}} (por equipamento)',
      tierList: 'Sem adiantamento · {{total}} na entrega (por equipamento)',
      tierPrepay: '{{deposit}} de pré-pagamento · preço final {{total}} (por equipamento)',
      depositTotal: 'Adiantamento total',
      deliveryTotal: 'Total na entrega',
      grandTotal: 'Preço final total',
      vat: 'A todos os valores acresce IVA.',
      contact: 'Os seus dados',
      organization: 'Consultório / empresa',
      name: 'Pessoa de contacto',
      address: 'Morada',
      phone: 'Telefone',
      message: 'Mensagem',
      confirmations:
        'As suas confirmações: pré-encomenda vinculativa (versão {{bindingVersion}}), informações sobre proteção de dados lidas (versão {{consentVersion}}).',
      notAcceptance:
        'Este e-mail confirma a receção da sua pré-encomenda; ainda não constitui uma aceitação. O contrato é celebrado com a nossa confirmação de encomenda.',
      delivery:
        'A entrega está prevista a partir do início do segundo trimestre de 2027; esta data não é vinculativa.',
      terms: 'Aplicam-se os nossos Termos e Condições Gerais. Proteção de dados: {{privacyUrl}}.',
      questions: 'Em caso de dúvidas, basta responder a este e-mail.',
      regards: 'Com os melhores cumprimentos',
      team: 'A sua equipa PolarisDX',
    },
  },
  da: {
    consumerOrder: {
      subject: 'Vi har modtaget din bestillingsforespørgsel',
      title: 'Vi har modtaget din bestillingsforespørgsel',
      greeting: 'Hej',
      received:
        'tak for din bestillingsforespørgsel. Vi har modtaget den og vender tilbage med pris samt forsendelses- og betalingsdetaljer.',
      details: 'Dine oplysninger',
      reference: 'Sagsnummer',
      product: 'Produkt',
      variant: 'Variant',
      quantity: 'Antal',
      quantityAdvice: 'Flere – bed om rådgivning',
      notPurchase:
        'Dette er en bestillingsforespørgsel, ikke en købsaftale og ikke en betaling. Pris, tilgængelighed og levering bekræftes særskilt.',
      regards: 'Med venlig hilsen',
      team: 'Dit PolarisDX-team',
    },
    support: {
      subject: 'Vi har modtaget din supportanmodning',
      title: 'Vi har modtaget din supportanmodning',
      greeting: 'Hej',
      received:
        'Tak for din supportanmodning. Vi har modtaget din besked og vender tilbage hurtigst muligt.',
      details: 'Dine oplysninger',
      issueType: 'Problemtype',
      subjectLabel: 'Emne',
      regards: 'Venlig hilsen',
      team: 'PolarisDX-supportteamet',
    },
    roi: {
      subject: 'Din IglooPro ROI-rapport',
      title: 'Din IglooPro ROI-rapport',
      subtitle: 'Point-of-care-diagnostik · PolarisDX',
      introAttachment:
        'Tak for din interesse. Vi har udarbejdet din personlige eksempelberegning ud fra dine oplysninger; rapporten er også vedhæftet som PDF.',
      introNoAttachment:
        'Tak for din interesse. Vi har udarbejdet din personlige eksempelberegning ud fra dine oplysninger.',
      inputs: 'Dine oplysninger',
      results: 'Dit resultat (eksempelberegning)',
      cta: 'Book en rådgivning',
      disclaimer:
        'Uforpligtende eksempelberegning baseret på dine oplysninger. Omsætning eller fortjeneste garanteres ikke — resultaterne afhænger af din praksis’ individuelle værdier.',
      practice: 'Praksis',
      area: 'Fagområde',
      tests: 'Test pr. måned',
      price: 'Pris pr. test',
      material: 'Materialeomkostning pr. test',
      minutes: 'Minutter pr. test',
      staff: 'Personaleomkostning pr. time',
      investment: 'Investering i udstyr',
      month: 'Dækningsbidrag / måned',
      revenue: 'Privatpatientomsætning / måned',
      year: 'Dækningsbidrag / år',
      perTest: 'Dækningsbidrag pr. test',
      payback: 'Tilbagebetalingstid',
      months: 'måneder',
    },
    polarisOnePreorder: {
      subject: 'Vi har modtaget din forudbestilling af Polaris One – {{reference}}',
      title: 'Vi har modtaget din forudbestilling af Polaris One',
      greeting: 'Kære {{name}},',
      received:
        'Tak for din forudbestilling. Den blev modtaget hos os den {{date}} kl. {{time}} (tysk tid).',
      details: 'Din forudbestilling',
      reference: 'Forudbestillingsnummer',
      quantity: 'Polaris One, antal',
      tier: 'Valgt trin',
      tierStandard:
        '{{deposit}} i udbetaling · {{onDelivery}} ved levering · slutpris {{total}} (pr. apparat)',
      tierList: 'Uden udbetaling · {{total}} ved levering (pr. apparat)',
      tierPrepay: '{{deposit}} i forudbetaling · slutpris {{total}} (pr. apparat)',
      depositTotal: 'Udbetaling i alt',
      deliveryTotal: 'Ved levering i alt',
      grandTotal: 'Slutpris i alt',
      vat: 'Alle beløb er ekskl. moms.',
      contact: 'Dine oplysninger',
      organization: 'Praksis / virksomhed',
      name: 'Kontaktperson',
      address: 'Adresse',
      phone: 'Telefon',
      message: 'Besked',
      confirmations:
        'Dine bekræftelser: bindende forudbestilling (version {{bindingVersion}}), oplysninger om databeskyttelse læst (version {{consentVersion}}).',
      notAcceptance:
        'Denne e-mail bekræfter, at vi har modtaget din forudbestilling; den er endnu ikke en accept. Aftalen indgås med vores ordrebekræftelse.',
      delivery:
        'Leveringen forventes at ske fra begyndelsen af 2. kvartal 2027; denne dato er ikke bindende.',
      terms: 'Vores generelle forretningsbetingelser gælder. Databeskyttelse: {{privacyUrl}}.',
      questions: 'Har du spørgsmål, kan du blot besvare denne e-mail.',
      regards: 'Med venlig hilsen',
      team: 'Dit PolarisDX-team',
    },
  },
  nl: {
    consumerOrder: {
      subject: 'We hebben uw bestelaanvraag ontvangen',
      title: 'We hebben uw bestelaanvraag ontvangen',
      greeting: 'Hallo',
      received:
        'hartelijk dank voor uw bestelaanvraag. We hebben deze ontvangen en nemen contact met u op met de prijs en de verzend- en betaalgegevens.',
      details: 'Uw gegevens',
      reference: 'Dossiernummer',
      product: 'Product',
      variant: 'Variant',
      quantity: 'Aantal',
      quantityAdvice: 'Meer – graag advies',
      notPurchase:
        'Dit is een bestelaanvraag, geen koopovereenkomst en geen betaling. Prijs, beschikbaarheid en levering bevestigen we apart.',
      regards: 'Met vriendelijke groet',
      team: 'Uw PolarisDX-team',
    },
    support: {
      subject: 'Uw supportaanvraag is ontvangen',
      title: 'Uw supportaanvraag is ontvangen',
      greeting: 'Hallo',
      received:
        'Bedankt voor uw supportaanvraag. We hebben uw bericht ontvangen en nemen zo snel mogelijk contact met u op.',
      details: 'Uw gegevens',
      issueType: 'Probleemtype',
      subjectLabel: 'Onderwerp',
      regards: 'Met vriendelijke groet',
      team: 'Het PolarisDX-supportteam',
    },
    roi: {
      subject: 'Uw IglooPro ROI-rapport',
      title: 'Uw IglooPro ROI-rapport',
      subtitle: 'Point-of-care-diagnostiek · PolarisDX',
      introAttachment:
        'Bedankt voor uw interesse. Op basis van uw invoer hebben we uw persoonlijke voorbeeldberekening opgesteld; het rapport is ook als pdf bijgevoegd.',
      introNoAttachment:
        'Bedankt voor uw interesse. Op basis van uw invoer hebben we uw persoonlijke voorbeeldberekening opgesteld.',
      inputs: 'Uw invoer',
      results: 'Uw resultaat (voorbeeldberekening)',
      cta: 'Plan een adviesgesprek',
      disclaimer:
        'Niet-bindende voorbeeldberekening op basis van uw invoer. Omzet of winst wordt niet gegarandeerd — resultaten hangen af van de individuele waarden van uw praktijk.',
      practice: 'Praktijk',
      area: 'Vakgebied',
      tests: 'Tests per maand',
      price: 'Prijs per test',
      material: 'Materiaalkosten per test',
      minutes: 'Minuten per test',
      staff: 'Personeelskosten per uur',
      investment: 'Investering in apparatuur',
      month: 'Dekkingsbijdrage / maand',
      revenue: 'Omzet particuliere patiënten / maand',
      year: 'Dekkingsbijdrage / jaar',
      perTest: 'Dekkingsbijdrage per test',
      payback: 'Terugverdientijd',
      months: 'maanden',
    },
    polarisOnePreorder: {
      subject: 'We hebben uw voorbestelling van de Polaris One ontvangen – {{reference}}',
      title: 'We hebben uw voorbestelling van de Polaris One ontvangen',
      greeting: 'Beste {{name}},',
      received:
        'Hartelijk dank voor uw voorbestelling. Wij hebben deze ontvangen op {{date}} om {{time}} uur (Duitse tijd).',
      details: 'Uw voorbestelling',
      reference: 'Voorbestelnummer',
      quantity: 'Polaris One, aantal',
      tier: 'Gekozen staffel',
      tierStandard:
        '{{deposit}} aanbetaling · {{onDelivery}} bij levering · eindprijs {{total}} (per apparaat)',
      tierList: 'Zonder aanbetaling · {{total}} bij levering (per apparaat)',
      tierPrepay: '{{deposit}} vooruitbetaling · eindprijs {{total}} (per apparaat)',
      depositTotal: 'Aanbetaling totaal',
      deliveryTotal: 'Bij levering totaal',
      grandTotal: 'Eindprijs totaal',
      vat: 'Alle bedragen exclusief btw.',
      contact: 'Uw gegevens',
      organization: 'Praktijk / bedrijf',
      name: 'Contactpersoon',
      address: 'Adres',
      phone: 'Telefoon',
      message: 'Bericht',
      confirmations:
        'Uw bevestigingen: bindende voorbestelling (versie {{bindingVersion}}), privacyverklaring gelezen (versie {{consentVersion}}).',
      notAcceptance:
        'Deze e-mail bevestigt de ontvangst van uw voorbestelling; dit is nog geen aanvaarding. De overeenkomst komt tot stand met onze orderbevestiging.',
      delivery:
        'De levering vindt naar verwachting plaats vanaf begin Q2 2027; deze datum is niet bindend.',
      terms: 'Onze Algemene Voorwaarden zijn van toepassing. Privacyverklaring: {{privacyUrl}}.',
      questions: 'Heeft u vragen? Beantwoord dan gewoon deze e-mail.',
      regards: 'Met vriendelijke groet',
      team: 'Uw PolarisDX-team',
    },
  },
  cs: {
    consumerOrder: {
      subject: 'Přijali jsme vaši objednávkovou poptávku',
      title: 'Přijali jsme vaši objednávkovou poptávku',
      greeting: 'Dobrý den',
      received:
        'děkujeme za vaši objednávkovou poptávku. Přijali jsme ji a ozveme se vám s cenou a s údaji o dopravě a platbě.',
      details: 'Vaše údaje',
      reference: 'Číslo případu',
      product: 'Produkt',
      variant: 'Varianta',
      quantity: 'Množství',
      quantityAdvice: 'Více – prosím o radu',
      notPurchase:
        'Toto je objednávková poptávka, nikoli kupní smlouva ani platba. Cenu, dostupnost a dodání potvrzujeme samostatně.',
      regards: 'S pozdravem',
      team: 'Váš tým PolarisDX',
    },
    support: {
      subject: 'Obdrželi jsme váš požadavek na podporu',
      title: 'Obdrželi jsme váš požadavek na podporu',
      greeting: 'Dobrý den',
      received:
        'Děkujeme za váš požadavek na podporu. Zprávu jsme obdrželi a ozveme se co nejdříve.',
      details: 'Vaše údaje',
      issueType: 'Typ problému',
      subjectLabel: 'Předmět',
      regards: 'S pozdravem',
      team: 'Tým podpory PolarisDX',
    },
    roi: {
      subject: 'Váš ROI report IglooPro',
      title: 'Váš ROI report IglooPro',
      subtitle: 'Diagnostika v místě péče · PolarisDX',
      introAttachment:
        'Děkujeme za váš zájem. Z vašich údajů jsme připravili osobní modelový výpočet; report je přiložen také jako PDF.',
      introNoAttachment:
        'Děkujeme za váš zájem. Z vašich údajů jsme připravili osobní modelový výpočet.',
      inputs: 'Vaše vstupy',
      results: 'Váš výsledek (modelový výpočet)',
      cta: 'Domluvit konzultaci',
      disclaimer:
        'Nezávazný modelový výpočet založený na vašich údajích. Nezaručuje tržby ani zisk — výsledky závisí na individuálních hodnotách vaší praxe.',
      practice: 'Praxe',
      area: 'Specializace',
      tests: 'Testy za měsíc',
      price: 'Cena za test',
      material: 'Náklady na materiál za test',
      minutes: 'Minuty na test',
      staff: 'Náklady na personál za hodinu',
      investment: 'Investice do zařízení',
      month: 'Příspěvek na úhradu / měsíc',
      revenue: 'Tržby od samoplátců / měsíc',
      year: 'Příspěvek na úhradu / rok',
      perTest: 'Příspěvek na úhradu za test',
      payback: 'Doba návratnosti',
      months: 'měsíce',
    },
    polarisOnePreorder: {
      subject: 'Obdrželi jsme vaši předobjednávku Polaris One – {{reference}}',
      title: 'Obdrželi jsme vaši předobjednávku Polaris One',
      greeting: 'Dobrý den {{name}},',
      received:
        'děkujeme za vaši předobjednávku. Obdrželi jsme ji {{date}} v {{time}} (německého času).',
      details: 'Vaše předobjednávka',
      reference: 'Číslo předobjednávky',
      quantity: 'Polaris One, počet přístrojů',
      tier: 'Zvolená úroveň',
      tierStandard:
        '{{deposit}} záloha · {{onDelivery}} při dodání · konečná cena {{total}} (za přístroj)',
      tierList: 'Bez zálohy · {{total}} při dodání (za přístroj)',
      tierPrepay: '{{deposit}} platba předem · konečná cena {{total}} (za přístroj)',
      depositTotal: 'Záloha celkem',
      deliveryTotal: 'Při dodání celkem',
      grandTotal: 'Konečná cena celkem',
      vat: 'Ke všem částkám se připočítává DPH.',
      contact: 'Vaše údaje',
      organization: 'Praxe / firma',
      name: 'Kontaktní osoba',
      address: 'Adresa',
      phone: 'Telefon',
      message: 'Zpráva',
      confirmations:
        'Vaše potvrzení: závazná předobjednávka (verze {{bindingVersion}}), seznámení s informacemi o ochraně osobních údajů (verze {{consentVersion}}).',
      notAcceptance:
        'Tento e-mail potvrzuje, že jsme vaši předobjednávku obdrželi; zatím nejde o její přijetí. Smlouva vzniká až naším potvrzením objednávky.',
      delivery: 'Dodání se předpokládá od začátku 2. čtvrtletí 2027; tento termín je nezávazný.',
      terms: 'Platí naše Všeobecné obchodní podmínky. Ochrana osobních údajů: {{privacyUrl}}.',
      questions: 'S dotazy stačí odpovědět na tento e-mail.',
      regards: 'S pozdravem',
      team: 'Váš tým PolarisDX',
    },
  },
}

function resolveMailLocale(value) {
  const requested = typeof value === 'string' ? value.trim().toLowerCase() : ''
  const locale = Object.prototype.hasOwnProperty.call(MAIL_COPY, requested) ? requested : 'en'
  return { locale, requested, didFallback: locale !== requested }
}

function getMailCopy(locale) {
  return MAIL_COPY[resolveMailLocale(locale).locale]
}

function formatMailCurrency(value, locale) {
  const resolved = resolveMailLocale(locale).locale
  return new Intl.NumberFormat(resolved, {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(+value) ? +value : 0)
}

/**
 * SC-037 (Owner 2026-12-07): regionale Datumsformate wie im Frontend
 * (`src/lib/localeFormat.ts`), damit Erfolgsanzeige und Mail den Eingang gleich
 * schreiben. Die Schluessel folgen MAIL_COPY; ein Test haelt beide gleich.
 */
const MAIL_INTL_LOCALES = Object.freeze({
  de: 'de-DE',
  en: 'en-GB',
  pl: 'pl-PL',
  fr: 'fr-FR',
  it: 'it-IT',
  es: 'es-ES',
  pt: 'pt-PT',
  da: 'da-DK',
  nl: 'nl-NL',
  cs: 'cs-CZ',
})

/** Zeit des Unternehmens (Hamburg) — nicht die Zeitzone des Mailclients. */
const MAIL_TIME_ZONE = 'Europe/Berlin'

/**
 * Datum und Uhrzeit eines Vorgangs fuer eine Mail: immer Europe/Berlin, immer
 * 24-Stunden-Uhr. Ein ungueltiger Wert ergibt leere Teile statt eines Fehlers —
 * an einer Datumsformatierung darf keine Zustellung scheitern.
 */
function formatMailDateTime(value, locale) {
  const instant = new Date(value)
  if (Number.isNaN(instant.getTime())) return { date: '', time: '' }
  const resolved = resolveMailLocale(locale).locale
  const tag = MAIL_INTL_LOCALES[resolved] ?? resolved
  const format = (options) =>
    new Intl.DateTimeFormat(tag, { timeZone: MAIL_TIME_ZONE, ...options }).format(instant)
  return {
    date: format({ day: 'numeric', month: 'long', year: 'numeric' }),
    time: format({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
  }
}

module.exports = {
  MAIL_COPY,
  MAIL_INTL_LOCALES,
  MAIL_TIME_ZONE,
  resolveMailLocale,
  getMailCopy,
  formatMailCurrency,
  formatMailDateTime,
}
