import { Link } from 'react-router-dom';
import { ProductVisual } from '../components/ProductVisual';

export function AboutPage() {
  return (
    <div>
      {/* Editorial Header */}
      <section className="bg-[#DCEAF3]/60 border-b border-[#5A3828]/15 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs uppercase tracking-[0.22em] text-[#5A3828]">Our Heritage &amp; Atelier</p>
            <h1 className="mt-3 font-serif text-4xl sm:text-5xl font-semibold text-[#342219] leading-tight">
              Quiet Luxury Rooted in Craft and Feminine Poise.
            </h1>
            <p className="mt-5 text-[15px] sm:text-base text-[#342219]/80 leading-relaxed">
              Afsha Fashion&apos;s Hub was founded with a singular intention: to offer discerning wardrobes where traditional Indian handloom craftsmanship meets contemporary, breathable tailoring. Every garment is conceived in our signature harmonies of deep chocolate brown, serene powder blue, and warm cream ivory.
            </p>
          </div>
          <div className="lg:col-span-6 aspect-[4/3] overflow-hidden border border-[#5A3828]/15 bg-[#FAF8F4]">
            <ProductVisual
              src="/src/assets/images/hero_fashion_banner_1796290951712.jpg"
              alt="Afsha Fashion's Hub atelier craftsmanship"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* Mission, Vision, Philosophy */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14">
          <div className="bg-[#FAF8F4] border border-[#5A3828]/15 p-8 sm:p-10">
            <p className="text-xs uppercase tracking-[0.18em] text-[#5A3828]">01. Brand Mission</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#342219]">
              Timeless Dressing Without Compromise
            </h2>
            <p className="mt-4 text-[15px] text-[#342219]/80 leading-relaxed">
              Our mission is to create thoughtfully finished ethnic, western, casual, and celebratory garments that feel effortless against the skin and endure beyond fleeting seasonal trends. Through personal WhatsApp concierge ordering, every client receives attentive sizing and styling guidance directly from our house.
            </p>
          </div>

          <div className="bg-[#DCEAF3]/45 border border-[#5A3828]/15 p-8 sm:p-10">
            <p className="text-xs uppercase tracking-[0.18em] text-[#5A3828]">02. Brand Vision</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#342219]">
              A Modern Wardrobe House for Every Generation
            </h2>
            <p className="mt-4 text-[15px] text-[#342219]/80 leading-relaxed">
              We envision Afsha Fashion&apos;s Hub as a trusted destination for families and individuals seeking cohesive, refined attire—from a child&apos;s soft cotton-lined festive dress to tailored raw-silk menswear and heirloom velvet partywear.
            </p>
          </div>
        </div>

        {/* Commitment to Quality & Fashion Philosophy */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-[#FAF8F4] border border-[#5A3828]/15 p-8 sm:p-12">
          <div className="lg:col-span-5 aspect-[3/4] overflow-hidden border border-[#5A3828]/12">
            <ProductVisual
              src="/src/assets/images/womens_ethnic_anarkali_1796290952894.jpg"
              alt="Chanderi embroidery craftsmanship detail"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#5A3828]">03. Commitment to Quality</p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#342219]">
                Natural Fibres &amp; Small-Batch Finishing
              </h2>
              <p className="mt-3 text-[15px] text-[#342219]/80 leading-relaxed">
                We prioritize breathable mulberry silk, handwoven Chanderi, European flax linen, and soft organic mulmul linings. Each garment undergoes multi-stage inspection—checking seam allowance, embroidery tension, and drape balance before dispatch.
              </p>
            </div>

            <div className="pt-6 border-t border-[#5A3828]/15">
              <p className="text-xs uppercase tracking-[0.18em] text-[#5A3828]">04. Our Fashion Philosophy</p>
              <h3 className="mt-2 font-serif text-2xl font-semibold text-[#342219]">
                Restraint, Proportion, and Personal Grace
              </h3>
              <p className="mt-3 text-[15px] text-[#342219]/80 leading-relaxed">
                True elegance never shouts. By working within a disciplined palette of chocolate brown, powder blue, and cream white, our collections mix effortlessly across occasions, letting fine fabric texture and clean silhouette take center stage.
              </p>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="px-7 py-3.5 bg-[#5A3828] text-[#FAF8F4] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#342219] transition-colors"
              >
                Explore the Collection
              </Link>
              <Link
                to="/contact"
                className="px-7 py-3.5 border border-[#5A3828] text-[#5A3828] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#DCEAF3] transition-colors"
              >
                Speak With Our Stylists
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
