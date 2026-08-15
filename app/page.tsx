import Image from "next/image";
import { siteConfig, type PropertyConfig } from "@/config/site";
import { Icon } from "@/components/icon";
import { BookingForm } from "@/components/booking-form";
import { PropertyBookingLink } from "@/components/property-booking-link";

const nav = [["Главная", "#top"], ["Домики", "#houses"], ["Услуги", "#included"], ["Бронирование", "#booking"], ["Контакты", "#contacts"]] as const;

function Photo({ src, alt, priority = false }: { src: string; alt: string; priority?: boolean }) {
  return <Image src={src} alt={alt} fill priority={priority} sizes="(max-width: 700px) 92vw, 50vw" />;
}

function PropertyStory({ property, index }: { property: PropertyConfig; index: number }) {
  const variant = index < 2 ? "large" : index === 4 ? "brusnika" : "family";
  return (
    <article className={`propertyStory propertyStory--${variant}`} id={property.id}>
      <div className="propertyMedia">
        <div className="propertyMainPhoto"><Photo src={property.images[0]} alt={`${property.name}: ${property.description}`} /></div>
        <div className="propertyDetailPhoto"><Photo src={property.images[1]} alt={`${property.name}: деталь реального интерьера`} /></div>
        <span className="propertyCapacity">до {property.capacity} гостей</span>
      </div>
      <div className="propertyCopy">
        <p>{property.kind}</p><h3>{property.name}</h3><p className="propertyDescription">{property.description}</p>
        <ul>{property.amenities.map((amenity) => <li key={amenity}>{amenity}</li>)}</ul>
        <div className="propertyPrice"><span>от <strong>{property.price.toLocaleString("ru-RU")} ₽</strong></span><small>за сутки · цена временная</small></div>
        <PropertyBookingLink propertyId={property.id} label={`Проверить даты для ${property.name}`}>Проверить даты <Icon name="arrow" size={18} /></PropertyBookingLink>
      </div>
    </article>
  );
}

export default function HomePage() {
  const { brand, contacts, properties } = siteConfig;
  return (
    <main id="top">
      <section className="hero" aria-labelledby="hero-title">
        <Image className="heroImage" src="/images/hero-1280.webp" alt="Вечерний вид на освещённые деревянные гостевые дома «Медвежья поляна»" fill priority sizes="100vw" />
        <div className="heroShade" />
        <header className="header shell">
          <a className="brand" href="#top" aria-label="Медвежья поляна — на главную"><Image src={brand.logo} alt="Официальный логотип «Медвежья поляна»" width={120} height={120} priority /><span>Гостевые дома на Нугуше</span></a>
          <nav className="desktopNav" aria-label="Основная навигация">{nav.map(([label, href], index) => <a className={index === 0 ? "active" : ""} href={href} key={href}>{label}</a>)}</nav>
          <a className="button buttonSmall headerCta" href="#booking">Забронировать</a>
          <details className="mobileNav"><summary aria-label="Открыть меню"><Icon name="menu" /></summary><nav aria-label="Мобильная навигация">{nav.map(([label, href]) => <a href={href} key={href}>{label}</a>)}</nav></details>
        </header>
        <div className="heroContent shell">
          <p className="eyebrow">{brand.eyebrow}</p>
          <h1 id="hero-title">{brand.titleLines.map((line) => <span key={line}>{line}</span>)}</h1>
          <p className="heroLead">{brand.heroText}</p>
          <div className="heroActions"><a className="button" href="#booking">Проверить свободные даты <Icon name="arrow" size={20} /></a><a className="textButton" href="#houses">Выбрать домик <Icon name="arrow" size={18} /></a></div>
          <div className="heroBenefits"><div><Icon name="users" /><span>До 10 гостей</span></div><div><Icon name="family" /><span>Всё для семейного отдыха</span></div><div><Icon name="fire" /><span>Баня, бассейн и мангальная зона</span></div></div>
        </div>
        <div className="infoPanel shell"><div><Icon name="pin" /><span>Башкортостан<small>Нугуш</small></span></div><div><Icon name="wifi" /><span>Бесплатный<small>Wi-Fi</small></span></div><div><Icon name="parking" /><span>Бесплатная<small>парковка</small></span></div><div><Icon name="paw" /><span>Можно с детьми<small>и животными</small></span></div></div>
      </section>

      <section className="houses section shell" id="houses">
        <header className="sectionHeading"><p>Пять вариантов для отдыха</p><h2>Дом, где вашей семье будет просторно</h2><span>От компактной «Брусники» до двух домов на десять гостей. Все фотографии — реальные.</span></header>
        <nav className="propertyChooser" aria-label="Быстрое сравнение вариантов">
          {properties.map((property) => <a href={`#${property.id}`} key={property.id}><span><strong>{property.name}</strong><small>{property.kind}</small></span><b>до {property.capacity}</b><em>от {property.price.toLocaleString("ru-RU")} ₽</em><Icon name="arrow" size={17} /></a>)}
        </nav>
        <div className="propertyStories">{properties.map((property, index) => <PropertyStory property={property} index={index} key={property.id} />)}</div>
      </section>

      <section className="interiors section" aria-labelledby="interiors-title"><div className="shell interiorsGrid">
        <div className="interiorsCopy"><h2 id="interiors-title">Внутри — тепло, дерево и башкирский характер</h2><p>Просторные комнаты, собственные кухни и детали с национальным орнаментом создают атмосферу настоящего загородного дома. Здесь удобно собраться всей семьёй, приготовить ужин и спокойно отдохнуть после дня на Нугуше.</p></div>
        <div className="interiorPhoto interiorPhoto--tall"><Photo src="/images/family-1-6.webp" alt="Резное зеркало с башкирским орнаментом в деревянном интерьере" /></div>
        <div className="interiorPhoto"><Photo src="/images/house-2-2.webp" alt="Большой обеденный стол и деревянная кухня" /></div>
        <div className="interiorPhoto"><Photo src="/images/brusnika-5.webp" alt="Спальная зона номера «Брусника» с декоративной перегородкой" /></div>
      </div></section>

      <section className="included section shell" id="included">
        <header className="sectionHeading"><p>Без скрытых доплат</p><h2>Всё уже включено</h2><span>Детям есть чем заняться, взрослым — где выдохнуть. Не нужно искать баню, парковку или место для ужина.</span></header>
        <div className="includedStage"><div className="includedPhoto includedPhoto--pool"><Photo src="/images/activities-2.webp" alt="Реальный бассейн на территории «Медвежьей поляны»" /></div><div className="includedPhoto includedPhoto--play"><Photo src="/images/activities-1.webp" alt="Детский батут на территории гостевых домов" /></div><ul className="includedList">{siteConfig.included.map((item, index) => <li key={item}><span>{String(index + 1).padStart(2, "0")}</span>{item}</li>)}</ul></div>
      </section>

      <section className="bath section"><div className="bathPhoto"><Photo src="/images/bath-1.webp" alt="Печь с камнями в настоящей дровяной бане" /></div><div className="bathPhoto bathPhoto--people"><Photo src="/images/bath-4.webp" alt="Семейный отдых в парной «Медвежьей поляны»" /></div><div className="bathCopy"><h2>Баня после насыщенного дня</h2><p>Настоящий жар, аромат дерева и спокойный вечер на террасе — всё, что нужно после прогулок и отдыха на Нугуше.</p><span>Баня включена в основные удобства</span></div></section>

      <section className="booking section" id="booking"><div className="shell bookingGrid"><header><p>Прямое бронирование</p><h2>Выберите свободное время</h2><span>На сайте появляются только интервалы, которые создал владелец. Первая заявка закрепляет время и закрывает его для остальных.</span></header><BookingForm timeZone={siteConfig.timeZone} properties={properties.map(({ id, name, capacity, price }) => ({ id, name, capacity, price }))} /></div></section>

      <section className="reviews section shell" aria-labelledby="reviews-title"><header className="sectionHeading"><p>Пока для проверки дизайна</p><h2 id="reviews-title">Как здесь может запомниться отдых</h2><span>Эти отзывы демонстрационные и будут заменены настоящими перед публикацией.</span></header><div className="reviewList">{siteConfig.reviews.map((review) => <blockquote key={review.author}><p>«{review.text}»</p><footer><strong>{review.author}</strong><span>{review.stay}</span></footer></blockquote>)}</div></section>

      <section className="route section shell" aria-labelledby="route-title"><div className="routeMap"><Icon name="pin" size={34} /><strong>Нугуш</strong><span>Точная точка появится после подтверждения адреса</span></div><div className="routeCopy"><p>Как добраться</p><h2 id="route-title">Нугуш, Республика Башкортостан</h2><span>Маршрут и точный адрес будут добавлены владельцем. Пока кнопка открывает поиск Нугуша в Яндекс Картах.</span><a className="button secondaryButton" href={contacts.routeUrl} target="_blank" rel="noreferrer">Построить маршрут <Icon name="arrow" size={18} /></a></div></section>

      <section className="contacts section" id="contacts"><div className="shell contactGrid"><div><p>Связаться с администратором</p><h2>{contacts.phoneDisplay}</h2><span>{contacts.location}<br />Ответы: {contacts.responseHours} · временно</span></div><div className="contactActions"><a className="button" href={contacts.phoneHref}><Icon name="phone" /> Позвонить</a><a className="button secondaryButton" href={contacts.whatsappUrl} target="_blank" rel="noreferrer">Написать в WhatsApp</a></div></div></section>

      <section className="finalCta section shell"><Image src={brand.logo} alt="Официальный логотип «Медвежья поляна»" width={180} height={180} /><div><h2>Ваш отдых на Нугуше начинается здесь</h2><p>Выберите подходящий дом, проверьте свободное время и отправьте заявку. Администратор свяжется с вами для подтверждения.</p><a className="button" href="#booking">Выбрать свободную дату <Icon name="arrow" size={20} /></a></div></section>

      <footer className="footer"><div className="shell footerGrid"><div className="footerBrand"><Image src={brand.logo} alt="Медвежья поляна" width={96} height={96} /><span>{contacts.location}<br /><a href={contacts.phoneHref}>{contacts.phoneDisplay}</a></span></div><nav>{nav.slice(1).map(([label, href]) => <a href={href} key={href}>{label}</a>)}</nav><div><a href={contacts.whatsappUrl}>WhatsApp</a><details><summary>Политика обработки персональных данных</summary><p>Данные формы используются только для обработки заявки и обратной связи. До публикации владелец добавит полную редакцию политики и реквизиты оператора.</p></details></div></div></footer>
      <div className="mobileDock"><a href={contacts.phoneHref}><Icon name="phone" size={20} /><span>Позвонить</span></a><a className="mobileDockPrimary" href="#booking">Проверить даты</a></div>
    </main>
  );
}
