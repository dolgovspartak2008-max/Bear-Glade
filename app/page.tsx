import Image from "next/image";
import { BookingModal } from "@/components/booking-modal";
import { BookingButton } from "@/components/property-booking-link";
import { Icon } from "@/components/icon";
import { siteConfig, type PropertyConfig } from "@/config/site";

const nav = [["Главная", "#top"], ["Домики", "#houses"], ["Развлечения", "#activities"], ["Контакты", "#contacts"]] as const;

const photoDescriptions: Record<string, readonly string[]> = {
  "Дом №1": ["Просторная обеденная зона деревянного дома", "Гостиная и кухня для большой семьи", "Спальня в деревянном интерьере", "Душевая комната дома"],
  "Дом №2": ["Деревянная кухня и большой обеденный стол", "Спальная зона большого дома", "Балкон дома с местом для отдыха", "Душевая комната дома"],
  "Номер «Байрам»": ["Деревянный интерьер номера с башкирским декором", "Кухня и обеденная зона номера", "Санузел номера", "Резное зеркало с национальным орнаментом"],
  "Семейный номер": ["Двуспальная и двухъярусные кровати", "Большая семейная обеденная зона", "Душевая комната семейного номера", "Башкирский декор в деревянном интерьере"],
  "Номер «Брусника»": ["Светлая спальная зона с деревянной перегородкой", "Компактная кухня номера", "Диван и зона отдыха", "Обеденная зона номера"],
  "Развлечения на территории": ["Бассейн на территории гостевых домов", "Детский батут и игровая площадка"],
  "Настоящая баня и терраса": ["Гости отдыхают на деревянной террасе бани", "Гости в деревянной парной", "Дровяная печь с камнями в бане"],
};

function PhotoRail({ images, name }: { images: readonly string[]; name: string }) {
  return <div className="photoRail" aria-label={`Фотографии: ${name}`}>{images.map((src, index) => <figure key={src}><Image src={src} alt={photoDescriptions[name]?.[index] ?? name} fill quality={90} sizes="(max-width: 760px) 86vw, 360px" /></figure>)}</div>;
}

function PropertyAccordion({ property, first }: { property: PropertyConfig; first: boolean }) {
  return (
    <details className="propertyAccordion" open={first} id={property.id} name="properties">
      <summary>
        <span><strong>{property.name}</strong><small>{property.kind}</small><small>{property.bestFor}</small></span>
        <span className="propertyFacts"><b>до {property.capacity} гостей</b><small>{property.keyFact}</small><em>{property.priceTemporary ? "Ориентировочно от" : "От"} {property.price.toLocaleString("ru-RU")} ₽ / сутки</em><i>+</i></span>
      </summary>
      <div className="accordionBody">
        <PhotoRail images={property.images} name={property.name} />
        <div className="propertyCopy"><p>{property.description}</p><ul>{property.amenities.map((item) => <li key={item}>{item}</li>)}</ul><BookingButton propertyId={property.id}>Проверить даты этого варианта <Icon name="arrow" size={18} /></BookingButton></div>
      </div>
    </details>
  );
}

export default function HomePage() {
  const { brand, contacts, policies, properties, activities, bath } = siteConfig;
  const bookingProperties = properties.map(({ id, name, capacity, price, priceTemporary }) => ({ id, name, capacity, price, priceTemporary }));
  return (
    <main id="top">
      <section className="hero" aria-labelledby="hero-title">
        <Image className="heroImage" src="/images/hero-1280.webp" alt="Освещённые деревянные гостевые дома «Медвежья поляна» вечером" fill priority quality={90} sizes="100vw" />
        <div className="heroShade" />
        <header className="header shell">
          <a className="brand" href="#top" aria-label="Медвежья поляна — на главную"><Image src={brand.logo} alt="Официальный логотип «Медвежья поляна»" width={82} height={82} priority /><span>Гостевые дома<br />на Нугуше</span></a>
          <nav className="desktopNav" aria-label="Основная навигация">{nav.map(([label, href]) => <a href={href} key={href}>{label}</a>)}</nav>
          <BookingButton className="button buttonSmall headerCta">Проверить свободные даты</BookingButton>
          <details className="mobileNav"><summary aria-label="Открыть меню"><Icon name="menu" /></summary><nav>{nav.map(([label, href]) => <a href={href} key={href}>{label}</a>)}<BookingButton>Проверить свободные даты</BookingButton></nav></details>
        </header>
        <div className="heroContent shell">
          <p className="eyebrow">{brand.eyebrow}</p>
          <h1 id="hero-title">{brand.titleLines.map((line) => <span key={line}>{line}</span>)}</h1>
          <p className="heroLead">{brand.heroText}</p>
          <div className="heroActions"><BookingButton>Проверить свободные даты</BookingButton><a className="heroHouseLink" href="#houses">Выбрать домик <Icon name="arrow" size={18} /></a></div>
        </div>
        <div className="infoPanel shell"><div><Icon name="pin" /><span>Башкортостан<small>Нугуш</small></span></div><div><Icon name="wifi" /><span>Бесплатный<small>Wi-Fi</small></span></div><div><Icon name="parking" /><span>Бесплатная<small>парковка</small></span></div><div><Icon name="paw" /><span>С детьми<small>и животными</small></span></div></div>
      </section>

      <section className="section houses shell" id="houses">
        <header className="sectionHeading"><p>Пять вариантов для отдыха</p><h2>Выберите свой дом на Нугуше</h2><span>Нажмите на вариант — откроются описание и реальные фотографии.</span></header>
        <div className="propertyAccordions">{properties.map((property, index) => <PropertyAccordion property={property} first={index === 0} key={property.id} />)}</div>
      </section>

      <section className="section shell" id="activities">
        <details className="experienceAccordion">
          <summary><span><small>Всё уже включено</small><strong>{activities.title}</strong></span><i>+</i></summary>
          <div className="experienceBody"><p>{activities.description}</p><PhotoRail images={activities.images} name="Развлечения на территории" /></div>
        </details>
      </section>

      <section className="section bath shell" aria-labelledby="bath-title"><div className="bathCopy"><p>Отдых без спешки</p><h2 id="bath-title">{bath.title}</h2><span>{bath.description}</span></div><PhotoRail images={bath.images} name="Настоящая баня и терраса" /></section>

      <section className="section stayFacts shell" aria-labelledby="stay-facts-title">
        <header className="sectionHeading">
          <h2 id="stay-facts-title">Что важно знать до поездки</h2>
        </header>
        <dl>
          <div><dt>Заезд и выезд</dt><dd>{policies.checkIn}, {policies.checkOut}</dd></div>
          <div><dt>Семейный отдых</dt><dd>Можно с детьми и животными</dd></div>
          <div><dt>На территории</dt><dd>Парковка и Wi‑Fi включены</dd></div>
          <div><dt>Оплата</dt><dd>На сайте оплата не требуется</dd></div>
        </dl>
      </section>

      <section className="section route shell" aria-labelledby="route-title"><div className="routeMap"><Icon name="pin" size={30} /><strong>Нугуш</strong><span>Точную точку отправим после подтверждения</span></div><div className="routeCopy"><p>Как добраться</p><h2 id="route-title">Нугуш, Республика Башкортостан</h2><span>Точную точку на карте администратор отправит после подтверждения заявки. Пока ссылка открывает Нугуш в Яндекс Картах.</span><a className="button secondaryButton" href={contacts.routeUrl} target="_blank" rel="noreferrer">Построить маршрут <Icon name="arrow" size={18} /></a></div></section>

      <section className="contacts" id="contacts"><div className="shell contactGrid"><div><p>Связаться с администратором</p><h2>{contacts.phoneDisplay}</h2><span>{contacts.location}<br />{contacts.responseHours}{contacts.responseHoursTemporary && <><br />Уточните актуальное время у администратора.</>}</span></div><div className="contactActions"><BookingButton>Забронировать</BookingButton><a className="button secondaryButton" href={contacts.phoneHref}><Icon name="phone" /> Позвонить</a><a className="whatsappLink" href={contacts.whatsappUrl} target="_blank" rel="noreferrer">Написать в WhatsApp</a></div></div></section>

      <footer className="footer"><div className="shell footerGrid"><div className="footerBrand"><Image src={brand.logo} alt="Медвежья поляна" width={88} height={88} /><span>{contacts.location}</span></div><div className="socialLinks">{contacts.vkUrl && <a href={contacts.vkUrl}>ВКонтакте</a>}{contacts.telegramUrl && <a href={contacts.telegramUrl}>Telegram</a>}</div><details><summary>Обработка персональных данных</summary><p>Имя, телефон, состав группы, выбранный вариант и интервал используются для обработки заявки и связи с гостем. Срок хранения и порядок удаления данных уточняйте у владельца по телефону {contacts.phoneDisplay}; по этому же номеру можно отозвать согласие.</p></details></div></footer>

      <BookingModal
        properties={bookingProperties}
        timeZone={siteConfig.timeZone}
        contacts={siteConfig.contacts}
        policies={siteConfig.policies}
      />
    </main>
  );
}
