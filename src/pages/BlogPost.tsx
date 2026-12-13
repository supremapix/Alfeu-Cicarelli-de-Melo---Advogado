import NotFound from './NotFound';
import { SEO } from "../components/SEO"
import { useParams, Link, Navigate } from "react-router-dom"
import { motion } from "framer-motion"
import { getPostBySlug } from "@/data/blog"
import Markdown from "react-markdown"
import rehypeRaw from "rehype-raw"
import { HeroSection } from "@/components/HeroSection"
import { AdvogadoProfile } from "@/components/AdvogadoProfile"

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>()
  
  const post = getPostBySlug(slug || '')

  if (!post) {
    return <NotFound />
  }

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": post.title,
    "description": post.excerpt,
    "articleSection": post.articleSection || "Direito da Saúde",
    "inLanguage": "pt-BR",
    "author": {
      "@type": "Organization",
      "name": "Cicarelli Sociedade de Advogados",
      "url": "https://sp.cicarelli.adv.br"
    },
    "publisher": {
      "@type": "Organization",
      "name": "Cicarelli Sociedade de Advogados",
      "url": "https://sp.cicarelli.adv.br",
      "logo": {
        "@type": "ImageObject",
        "url": "https://sp.cicarelli.adv.br/android-chrome-512x512.png"
      }
    },
    "datePublished": post.datePublished || "2026-05-10T09:00:00-03:00",
    "dateModified": post.dateModified || "2026-08-14T12:00:00-03:00",
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `https://sp.cicarelli.adv.br/blog/${post.slug}`
    },
    "image": post.cover ? { "@type": "ImageObject", "url": "https://sp.cicarelli.adv.br" + post.cover.path, "width": post.cover.width, "height": post.cover.height } : "https://sp.cicarelli.adv.br/og-image.png"
  }

  const faqSchema = post.faq && post.faq.length ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": post.faq.map(item => ({
      "@type": "Question",
      "name": item.q,
      "acceptedAnswer": { "@type": "Answer", "text": item.a }
    }))
  } : null

  return (
    <>
      <SEO 
        title={`${post.title} | Cicarelli Sociedade de Advogados`} 
        description={post.excerpt}
        canonical={`https://sp.cicarelli.adv.br/blog/${post.slug}`}
        customSchema={faqSchema ? [articleSchema, faqSchema] : articleSchema}
        ogType="article"
        ogImage={post.cover}
      />
      
      <HeroSection
        badge={post.tag}
        title={post.title}
        height="medium"
      >
        <div className="flex flex-wrap items-center text-sm text-gray-300 gap-6 mt-4 opacity-90">
          <span className="flex items-center">
            <i className="ri-calendar-line mr-2 text-gold"></i> {post.date.replace('Acesso em ', '')}
          </span>
          <span className="flex items-center">
            <i className="ri-user-line mr-2 text-gold"></i> {post.author}
          </span>
          {post.readTime && (
            <span className="flex items-center">
              <i className="ri-time-line mr-2 text-gold"></i> {post.readTime}
            </span>
          )}
        </div>
      </HeroSection>

      <div className="py-24 bg-gray-lt min-h-screen relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1589829085413-56de8ae18c73?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-fixed bg-center opacity-[0.03] pointer-events-none z-0" />
        <div className="container mx-auto px-4 max-w-4xl min-h-screen relative z-10">
          
          <Link to="/blog" className="text-gold hover:text-gold-dk font-medium mb-8 inline-flex items-center uppercase tracking-widest text-xs">
            <i className="ri-arrow-left-line mr-2 text-lg"></i> Voltar para o Blog
          </Link>
          
          <motion.div initial={false} animate={{opacity: 1, y: 0}}>
            
            <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-gold/10">
              {post.cover && <figure className="mb-8">
                <img src={post.cover.path} alt={post.cover.alt} width={post.cover.width} height={post.cover.height} decoding="async" className="w-full h-auto rounded-2xl" />
                <figcaption className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm leading-relaxed text-gray-700">
                  <span>{post.coverCaption || 'Reconstituição visual ilustrativa; não é fotografia de arquivo.'}</span>
                  <span className="inline-flex items-center gap-2"><img src="/android-chrome-192x192.png" alt="" width="24" height="24" loading="lazy" /> <span>Cicarelli Sociedade de Advogados · <a href="tel:+5541999580015" className="underline">(41) 99958-0015</a></span></span>
                </figcaption>
              </figure>}
              {post.editorialHistory && <ul className="mb-8 flex flex-wrap gap-2" aria-label="Temas do artigo">
                {['ABC industrial','Convênios-empresa','Dados da ANS'].map(label => <li key={label} className="rounded-full bg-[#e7eef5] px-3 py-1.5 font-semibold text-[#163248] motion-safe:transition-transform motion-safe:hover:-translate-y-0.5">{label}</li>)}
              </ul>}
              <div className="prose prose-lg max-w-none text-gray-800 prose-headings:font-serif prose-headings:text-primary prose-a:text-gold hover:prose-a:text-gold-dk prose-strong:text-primary marker:text-gold prose-details:border prose-details:border-gold/20 prose-details:rounded-xl prose-details:p-4 prose-details:my-4 prose-details:bg-gray-50/50 prose-summary:font-serif prose-summary:font-bold prose-summary:text-primary prose-summary:cursor-pointer prose-summary:text-lg hover:prose-summary:text-gold transition-colors">
                <Markdown rehypePlugins={[rehypeRaw]}>{post.content}</Markdown>
              </div>
              
              {!post.editorialHistory && <div className="mt-12 pt-8 border-t border-gold/20 flex flex-col items-center bg-navy-light/5 p-8 rounded-2xl">
                <h3 className="font-serif text-2xl font-bold text-primary mb-4 text-center">Precisa de suporte jurídico especializado?</h3>
                <p className="text-gray-600 mb-6 text-center max-w-xl">{post.spDigital ? 'Atendimento digital para pacientes em São Paulo, com análise individual da documentação e atuação perante o TJSP quando cabível. Conteúdo informativo, sem promessa de resultado ou prazo.' : 'Nossa equipe atua em Curitiba, Região Metropolitana, todo o Paraná e território nacional. Tire suas dúvidas com um especialista.'}</p>
                <a href="https://wa.me/5541999580015" target="_blank" rel="noopener noreferrer" className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-8 rounded-full shadow-lg shadow-green-600/30 transition-all flex items-center">
                  <i className="ri-whatsapp-fill text-2xl mr-2"></i> Falar com Especialista
                </a>
              </div>}
            </div>
          </motion.div>
        </div>
      </div>

      {!post.editorialHistory && <AdvogadoProfile 
        imageIndex={2} 
        title="Cicarelli Sociedade de Advogados" 
        altText="Cicarelli Sociedade de Advogados - Especialistas em Direito da Saúde e Defesa Médica" 
      />}
    </>
  )
}
