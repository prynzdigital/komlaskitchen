"use client";

import PageBanner from "@/components/PageBanner";
import MenuItemCard from "@/components/MenuItemCard";
import WeeklySchedule from "@/components/WeeklySchedule";
import FoodKingLayout from "@/layouts/FoodKingLayout";
import Link from "next/link";
import { useState } from "react";
import { useSite } from "@/components/SiteDataProvider";
import { DEFAULT_MENU_IMAGE, MENU_DOWNLOAD_PATH, telHref } from "@/lib/siteDefaults";

const MenuPage = () => {
  const { menu, settings, schedule } = useSite();
  const menuItems = menu.items.filter((m) => !m.hidden);
  const CATEGORIES = menu.categories.filter((c) => menuItems.some((m) => m.category === c.id));
  const tel = telHref(settings.phonePrimary);
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredItems =
    activeCategory === "all" ? menuItems : menuItems.filter((item) => item.category === activeCategory);

  return (
    <FoodKingLayout>
      <PageBanner
        pageName="Our Menu"
        title={
          <>
            A Feast of <em>Ghanaian</em> Flavours
          </>
        }
        subtitle="Family trays, slow-simmered soups and golden sides — cooked fresh every day and delivered across Chicago."
        images={["/pictures/opt/jollof2.webp"]}
      />
      <div className="lx-light">
  
        <section className="lx-sec" style={{ paddingBottom: 0 }}>
          <div className="container">
            <WeeklySchedule />
          </div>
        </section>
  
        <section id="menu" className="lx-sec" style={{ scrollMarginTop: 90 }}>
          <div className="container">
            <div className="lx-center lx-head">
              <span className="lx-eyebrow">Order Online</span>
              <h2 className="lx-h2">
                Choose your <em>favourites</em>
              </h2>
              <p className="lx-lead">
                Pick a size, choose your protein and add to cart — or call{" "}
                <a href={tel} style={{ color: "var(--gilt-600)", fontWeight: 700, whiteSpace: "nowrap" }}>
                  {settings.phonePrimary}
                </a>{" "}
                and we&apos;ll take care of everything.
              </p>
            </div>

            <div className="lx-menu-dl">
              <a href={MENU_DOWNLOAD_PATH} download className="kw-btn kw-btn-fill">
                <i className="fas fa-file-download" /> Download Menu
              </a>
              {(settings.menuImage || DEFAULT_MENU_IMAGE) === DEFAULT_MENU_IMAGE && (
                <a href={`${MENU_DOWNLOAD_PATH}?format=pdf`} download className="kw-btn kw-btn-glass">
                  <i className="fas fa-print" /> PDF for printing
                </a>
              )}
            </div>
  
            <div className="lx-filter">
              <div className="lx-pills lx-glass" role="tablist" aria-label="Menu categories">
                {[{ id: "all", label: "All Dishes" }, ...CATEGORIES].map((cat) => (
                  <button
                    key={cat.id}
                    role="tab"
                    aria-selected={activeCategory === cat.id}
                    className={`lx-pill${activeCategory === cat.id ? " on" : ""}`}
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
  
            <div className="row g-4">
              {filteredItems.map((item) => (
                <div key={item.id} className="col-xl-4 col-md-6">
                  <MenuItemCard item={item} />
                </div>
              ))}
            </div>
          </div>
        </section>
  
        <section className="lx-sec">
          <div className="container">
            <div className="lx-glass lx-cta">
              <div className="lx-cta-photo">
                <img src="/pictures/opt/chicken_bg.webp" alt="" loading="lazy" />
              </div>
              <div>
                <span className="lx-eyebrow">Catering & Celebrations</span>
                <h2 className="lx-h2">
                  Hosting something <em>special?</em>
                </h2>
                <p className="lx-lead" style={{ marginBottom: 28 }}>
                  Naming ceremonies, birthdays, office lunches — our family trays and custom party platters are made to
                  be shared. Tell us your guest count and we&apos;ll plan the perfect spread.
                </p>
                <div className="lx-actions">
                  <a href={tel} className="kw-btn kw-btn-fill">
                    <i className="fas fa-phone" /> Plan Your Order
                  </a>
                  <Link href="/contact" className="kw-btn kw-btn-glass">
                    Send a Message
                  </Link>
                </div>
              </div>
              <div className="lx-glass lx-hours">
                <h4>Opening Hours</h4>
                <div className="lx-hours-row">
                  <span>Monday – Sunday</span>
                  <b className="open">Open daily</b>
                </div>
                <div className="lx-hours-row">
                  <span>Kitchen hours</span>
                  <b>{settings.hours}</b>
                </div>
                {(schedule.blocks || []).map((block) => (
                  <div key={block.id || block.title} className="lx-hours-row">
                    <span>{block.days.map((d) => d.slice(0, 3)).join(" · ")} delivery</span>
                    <b>{block.delivery.map((d) => d.time).join(" & ")}</b>
                  </div>
                ))}
                <div className="lx-hours-row" style={{ borderBottom: 0 }}>
                  <span>
                    <i className="fas fa-map-marker-alt" style={{ color: "var(--gilt-400)", marginRight: 8 }} />
                    {settings.address}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </FoodKingLayout>
  );
};

export default MenuPage;
