"use client";

import { useMemo, useState } from "react";
import { useCart } from "@/context/CartContext";
import { EXTRA_CATEGORIES, computeUnitPrice, extraCartItem, formatCurrency, menuExtras, pickableProteins, portionLabel } from "@/lib/pricing";
import { useSite } from "@/components/SiteDataProvider";
import { telHref } from "@/lib/siteDefaults";

const Chip = ({ on, onClick, children }) => (
  <button type="button" className={`mc-chip${on ? " on" : ""}`} aria-pressed={on} onClick={onClick}>
    {children}
  </button>
);

const Group = ({ label, children }) => (
  <div className="mc-group">
    <div className="mc-label">{label}</div>
    <div className="mc-chips">{children}</div>
  </div>
);

// One straight row of equal boxes — used for sizes and protein portions.
const Segments = ({ label, count, children }) => (
  <div className="mc-group">
    {label && <div className="mc-label">{label}</div>}
    <div className="mc-seg" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
      {children}
    </div>
  </div>
);

// "$85.00" → "$85"; keeps cents when there are any.
const money = (n) => (Number.isInteger(n) ? `$${n}` : formatCurrency(n));

// "Small (Half Tray)" → ["Small", "Half Tray"]
const splitLabel = (label) => {
  const m = /^(.*?)\s*\((.*)\)\s*$/.exec(label);
  return m ? [m[1], m[2]] : [label, null];
};

const Photo = ({ item, priceLabel }) => (
  <div className="mc-img">
    {item.image ? (
      <img src={item.image} alt={item.alt} loading="lazy" />
    ) : (
      <div className="mc-noimg">
        <i className="fas fa-utensils" aria-hidden="true" />
        <span>Photo coming soon</span>
      </div>
    )}
    {item.available === false ? <span className="mc-tag mc-soldout">Sold out today</span> : item.popular && <span className="mc-tag">Popular</span>}
    <span className="mc-price">{priceLabel}</span>
  </div>
);

const MenuItemCard = ({ item }) => {
  const { addItem } = useCart();
  const { settings, menu } = useSite();
  const tel = telHref(settings.phonePrimary);
  // Extras & drinks offered inside main dishes, so they go in the cart together.
  const extras = useMemo(
    () => (EXTRA_CATEGORIES.includes(item.category) ? [] : menuExtras(menu.items, item.id)),
    [menu.items, item.id, item.category]
  );
  const [extraQty, setExtraQty] = useState({});
  const [extrasOpen, setExtrasOpen] = useState(false);
  const bumpExtra = (id, d) => setExtraQty((q) => ({ ...q, [id]: Math.max(0, Math.min(20, (q[id] || 0) + d)) }));
  const chosenExtras = extras.filter((x) => extraQty[x.id] > 0);
  const extrasTotal = chosenExtras.reduce((sum, x) => sum + computeUnitPrice(x) * extraQty[x.id], 0);
  const extrasCount = chosenExtras.reduce((sum, x) => sum + extraQty[x.id], 0);
  const soldOut = item.available === false;
  const isTiered = Array.isArray(item.sizes) && item.sizes.length > 0;
  const hasSizeChoice = isTiered && item.sizes.length > 1;

  const [selectedBase, setSelectedBase] = useState(item.baseOptions?.[0] ?? null);
  const [selectedSize, setSelectedSize] = useState(item.sizes?.[0]?.label ?? null);
  const [selectedProtein, setSelectedProtein] = useState(item.proteinOptions?.[0] ?? null);
  // Party trays: each protein has its own portion size (null = none). The first protein
  // starts at the tray's size and follows it until the customer picks a protein size.
  const addOnProteins = useMemo(() => pickableProteins(item), [item]);
  const [proteinSizes, setProteinSizes] = useState(() =>
    Object.fromEntries(addOnProteins.map((a, i) => [a.name, i === 0 ? item.sizes?.[0]?.label ?? null : null]))
  );
  const [proteinTouched, setProteinTouched] = useState(false);
  const portions = item.proteinAddOns
    ? addOnProteins.filter((a) => proteinSizes[a.name]).map((a) => ({ name: a.name, size: proteinSizes[a.name] }))
    : undefined;
  const chooseSize = (label) => {
    setSelectedSize(label);
    if (!proteinTouched) {
      setProteinSizes((prev) => Object.fromEntries(Object.entries(prev).map(([k, v]) => [k, v ? label : null])));
    }
  };
  const chooseProteinSize = (name, label) => {
    setProteinTouched(true);
    setProteinSizes((prev) => ({ ...prev, [name]: label }));
  };
  const [includedProteins, setIncludedProteins] = useState(item.includedProteins ?? []);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const unitPrice = useMemo(
    () =>
      isTiered ? computeUnitPrice(item, { size: selectedSize, protein: selectedProtein, portions }) : computeUnitPrice(item),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [item, isTiered, selectedSize, selectedProtein, JSON.stringify(portions)]
  );

  const toggleIncludedProtein = (protein) => {
    setIncludedProteins((prev) =>
      prev.includes(protein) ? prev.filter((p) => p !== protein) : [...prev, protein]
    );
  };

  const handleAddToCart = () => {
    addItem({
      menuItemId: item.id,
      name: item.name,
      image: item.image,
      unitPrice,
      quantity,
      selectedSize,
      selectedBase,
      selectedProtein,
      selectedProteinPortions: portions,
      selectedProteins: item.includedProteins ? includedProteins : undefined,
    });
    chosenExtras.forEach((x) => addItem(extraCartItem(x, extraQty[x.id])));
    setExtraQty({});
    setExtrasOpen(false);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  if (item.callOnly) {
    return (
      <article className="mc-card lx-glass lx-lift">
        <Photo item={item} priceLabel="Custom pricing" />
        <div className="mc-body">
          <h4>{item.name}</h4>
          <p className="mc-desc" style={{ flex: 1 }}>
            {item.description}
          </p>
          <div className="mc-foot">
            <a href={tel} className="kw-btn kw-btn-fill mc-add">
              <i className="fas fa-phone" /> Call to Order
            </a>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="mc-card lx-glass lx-lift">
      <Photo item={item} priceLabel={isTiered ? formatCurrency(unitPrice) : item.price} />

      <div className="mc-body">
        {item.badge && <span className="mc-badge">{item.badge}</span>}
        <h4>{item.name}</h4>
        <p className="mc-desc">{item.description}</p>

        {item.baseOptions && (
          <Segments label="Choose base" count={item.baseOptions.length}>
            {item.baseOptions.map((base) => (
              <Chip key={base} on={selectedBase === base} onClick={() => setSelectedBase(base)}>
                <b>{base}</b>
              </Chip>
            ))}
          </Segments>
        )}

        {hasSizeChoice && (
          <Segments label="Choose size" count={item.sizes.length}>
            {item.sizes.map((s) => {
              const [name, detail] = splitLabel(s.label);
              return (
                <Chip key={s.label} on={selectedSize === s.label} onClick={() => chooseSize(s.label)}>
                  <b>{name}</b>
                  {detail && <small>{detail}</small>}
                  <em>{money(s.price)}</em>
                </Chip>
              );
            })}
          </Segments>
        )}

        {isTiered && !hasSizeChoice && (
          <div className="mc-single">
            {item.sizes[0].label} — {formatCurrency(item.sizes[0].price)}
          </div>
        )}

        {item.proteinAddOns && addOnProteins.length > 0 && (
          <div className="mc-proteins">
            <div className="mc-label">Add protein · mix &amp; match</div>
            {addOnProteins.map((addOn) => {
              const offered = item.sizes.filter((s) => (addOn.prices[s.label] || 0) > 0);
              return (
                <div key={addOn.name} className="mc-protein-row">
                  <span className="mc-protein-name">{addOn.name}</span>
                  <div className="mc-seg" style={{ gridTemplateColumns: `repeat(${offered.length + 1}, minmax(0, 1fr))` }}>
                    <Chip on={!proteinSizes[addOn.name]} onClick={() => chooseProteinSize(addOn.name, null)}>
                      <b>None</b>
                      <em>—</em>
                    </Chip>
                    {offered.map((s) => (
                      <Chip key={s.label} on={proteinSizes[addOn.name] === s.label} onClick={() => chooseProteinSize(addOn.name, s.label)}>
                        <b>{portionLabel(s.label)}</b>
                        <em>+{money(addOn.prices[s.label])}</em>
                      </Chip>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {item.proteinOptions && (
          <Group label="Choose protein">
            {item.proteinOptions.map((protein) => (
              <Chip key={protein} on={selectedProtein === protein} onClick={() => setSelectedProtein(protein)}>
                {protein}
              </Chip>
            ))}
          </Group>
        )}

        {item.includedProteins && (
          <Group label="Included proteins · tap to remove, price stays the same">
            {item.includedProteins.map((protein) => {
              const active = includedProteins.includes(protein);
              return (
                <Chip key={protein} on={active} onClick={() => toggleIncludedProtein(protein)}>
                  {active && <i className="fas fa-check" />} {protein}
                </Chip>
              );
            })}
          </Group>
        )}

        {extras.length > 0 && !soldOut && (
          <div className={`mc-extras${extrasOpen ? " open" : ""}`}>
            <button type="button" className="mc-extras-toggle" aria-expanded={extrasOpen} onClick={() => setExtrasOpen((o) => !o)}>
              <span>
                <i className="fas fa-plus-circle" aria-hidden="true" /> Add extras &amp; drinks
              </span>
              <span className="mc-extras-sum">
                {extrasCount > 0 ? `${extrasCount} added · +${formatCurrency(extrasTotal)}` : `${extras.length} options`}
                <i className={`fas fa-chevron-${extrasOpen ? "up" : "down"}`} aria-hidden="true" />
              </span>
            </button>
            {extrasOpen && (
              <ul className="mc-extras-list">
                {extras.map((x) => {
                  const q = extraQty[x.id] || 0;
                  return (
                    <li key={x.id} className={q ? "on" : ""}>
                      <span className="mc-extra-name">{x.name}</span>
                      <span className="mc-extra-price">{formatCurrency(computeUnitPrice(x))}</span>
                      <span className="mc-extra-qty">
                        {q > 0 && (
                          <>
                            <button type="button" aria-label={`Remove one ${x.name}`} onClick={() => bumpExtra(x.id, -1)}>
                              –
                            </button>
                            <b>{q}</b>
                          </>
                        )}
                        <button type="button" aria-label={`Add ${x.name}`} onClick={() => bumpExtra(x.id, 1)}>
                          +
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        <div className="mc-foot">
          <div className="mc-row">
            <div className="mc-qty">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
                –
              </button>
              <span>{quantity}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((q) => q + 1)}>
                +
              </button>
            </div>
            <div className="mc-total">
              {formatCurrency(unitPrice * quantity + extrasTotal)}
              {extrasTotal > 0 && <small>incl. extras</small>}
            </div>
          </div>
          <div className="mc-actions">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={soldOut}
              className={`kw-btn kw-btn-fill mc-add${added ? " added" : ""}${soldOut ? " mc-add-off" : ""}`}
            >
              {soldOut ? (
                <>
                  <i className="fas fa-ban" /> Sold Out Today
                </>
              ) : added ? (
                <>
                  <i className="fas fa-check" /> Added
                </>
              ) : (
                <>
                  <i className="fas fa-cart-plus" /> Add to Cart
                </>
              )}
            </button>
            <a href={tel} aria-label="Call to order" className="mc-call">
              <i className="fas fa-phone" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
};

export default MenuItemCard;
