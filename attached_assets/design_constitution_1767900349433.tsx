import React, { useState, useEffect } from 'react';
import { Sparkles, Brain, Wand2, Upload, Globe, Zap, Eye, Copy, Check, FileCode, MessageSquare, FileJson, AlertTriangle, TrendingUp, Package, Filter, Search, Heart, Play, Shuffle, Layers, Grid3x3, Box, Type, Palette, Zap as Lightning, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VibecoderIntelligence = () => {
  const [currentView, setCurrentView] = useState('landing');
  const [analysisInput, setAnalysisInput] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [selectedGenome, setSelectedGenome] = useState('gen_neo_glass_07');
  const [copied, setCopied] = useState(null);
  const [previewEffect, setPreviewEffect] = useState('hover-lift');
  const [favorites, setFavorites] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [composerComponents, setComposerComponents] = useState([]);
  const [genomeMixer, setGenomeMixer] = useState({ material: 'glass', motion: 'inertial', color: 'cool-spectral' });

  // Expanded Style Genomes
  const genomes = {
    gen_neo_glass_07: {
      name: "Neo Glass",
      thesis: "Software should feel like calm physics",
      material: "glass",
      motion: "inertial",
      color: "cool-spectral",
      tokens: {
        "--radius-sm": "8px",
        "--radius-md": "16px",
        "--radius-lg": "24px",
        "--surface-0": "rgb(10, 10, 15)",
        "--surface-1": "rgba(255, 255, 255, 0.05)",
        "--surface-2": "rgba(255, 255, 255, 0.1)",
        "--accent": "rgb(139, 92, 246)",
        "--text-1": "rgb(248, 250, 252)",
        "--text-2": "rgb(148, 163, 184)"
      }
    },
    gen_warm_editorial: {
      name: "Warm Editorial",
      thesis: "Content deserves ceremony",
      material: "paper",
      motion: "deliberate",
      color: "warm-earth",
      tokens: {
        "--radius-sm": "2px",
        "--radius-md": "4px",
        "--radius-lg": "6px",
        "--surface-0": "rgb(252, 248, 242)",
        "--surface-1": "rgb(255, 253, 250)",
        "--surface-2": "rgb(255, 255, 255)",
        "--accent": "rgb(184, 92, 56)",
        "--text-1": "rgb(30, 25, 20)",
        "--text-2": "rgb(100, 85, 70)"
      }
    },
    gen_cyber_minimal: {
      name: "Cyber Minimal",
      thesis: "Information architecture as aesthetic",
      material: "matte",
      motion: "snappy",
      color: "neon",
      tokens: {
        "--radius-sm": "0px",
        "--radius-md": "0px",
        "--radius-lg": "0px",
        "--surface-0": "rgb(0, 0, 0)",
        "--surface-1": "rgb(20, 20, 20)",
        "--surface-2": "rgb(40, 40, 40)",
        "--accent": "rgb(0, 255, 255)",
        "--text-1": "rgb(255, 255, 255)",
        "--text-2": "rgb(120, 120, 120)"
      }
    },
    gen_soft_brutalism: {
      name: "Soft Brutalism",
      thesis: "Raw materials with human touch",
      material: "concrete",
      motion: "bouncy",
      color: "coral",
      tokens: {
        "--radius-sm": "8px",
        "--radius-md": "20px",
        "--radius-lg": "32px",
        "--surface-0": "rgb(230, 225, 220)",
        "--surface-1": "rgb(240, 235, 230)",
        "--surface-2": "rgb(250, 245, 240)",
        "--accent": "rgb(255, 107, 107)",
        "--text-1": "rgb(40, 35, 30)",
        "--text-2": "rgb(100, 95, 90)"
      }
    },
    gen_gradient_pop: {
      name: "Gradient Pop",
      thesis: "Energy through color and motion",
      material: "glossy",
      motion: "spring",
      color: "rainbow",
      tokens: {
        "--radius-sm": "12px",
        "--radius-md": "20px",
        "--radius-lg": "28px",
        "--surface-0": "rgb(15, 10, 20)",
        "--surface-1": "rgba(168, 85, 247, 0.1)",
        "--surface-2": "rgba(168, 85, 247, 0.2)",
        "--accent": "rgb(168, 85, 247)",
        "--text-1": "rgb(255, 255, 255)",
        "--text-2": "rgb(203, 213, 225)"
      }
    },
    gen_luxury_dark: {
      name: "Luxury Dark",
      thesis: "Sophistication through restraint",
      material: "velvet",
      motion: "elegant",
      color: "gold",
      tokens: {
        "--radius-sm": "4px",
        "--radius-md": "8px",
        "--radius-lg": "16px",
        "--surface-0": "rgb(10, 10, 10)",
        "--surface-1": "rgb(20, 20, 20)",
        "--surface-2": "rgb(30, 30, 30)",
        "--accent": "rgb(212, 175, 55)",
        "--text-1": "rgb(255, 255, 255)",
        "--text-2": "rgb(156, 163, 175)"
      }
    }
  };

  // Comprehensive Component Catalog
  const componentCatalog = [
    // Heroes
    {
      id: "cmp_hero_001",
      name: "Gradient Hero w/ Bento",
      category: "Heroes",
      quality: "Elite",
      layoutGrammar: ["center-stack", "cta-row", "visual-anchor"],
      surfaceGrammar: ["glass", "soft-border", "glow-accent"],
      motionSignature: ["fade-up", "reveal-words", "hover-lift"],
      pairsWellWith: ["Features Grid", "Pricing Section"],
      preview: "gradient-hero"
    },
    {
      id: "cmp_hero_002",
      name: "Split Hero w/ Image",
      category: "Heroes",
      quality: "Elite",
      layoutGrammar: ["split-60-40", "left-content", "right-visual"],
      surfaceGrammar: ["clean", "image-bleed"],
      motionSignature: ["fade-up", "parallax", "scale-in"],
      pairsWellWith: ["Features", "Testimonials"],
      preview: "split-hero"
    },
    {
      id: "cmp_hero_003",
      name: "Minimalist Hero",
      category: "Heroes",
      quality: "Elite",
      layoutGrammar: ["center-stack", "generous-spacing"],
      surfaceGrammar: ["clean", "subtle-accent"],
      motionSignature: ["fade-up", "typing-effect"],
      pairsWellWith: ["Logo Cloud", "Features"],
      preview: "minimal-hero"
    },
    // CTAs
    {
      id: "cmp_cta_001",
      name: "Magnetic CTA Card",
      category: "CTAs",
      quality: "Elite",
      layoutGrammar: ["centered", "icon-top"],
      surfaceGrammar: ["elevated", "soft-shadow"],
      motionSignature: ["scale-in", "hover-lift", "magnetic"],
      pairsWellWith: ["Hero", "Features"],
      preview: "magnetic-cta"
    },
    {
      id: "cmp_cta_002",
      name: "Banner CTA",
      category: "CTAs",
      quality: "Elite",
      layoutGrammar: ["horizontal", "split-content-action"],
      surfaceGrammar: ["gradient-bg", "border-glow"],
      motionSignature: ["fade-up", "pulse"],
      pairsWellWith: ["Footer", "Pricing"],
      preview: "banner-cta"
    },
    {
      id: "cmp_cta_003",
      name: "Inline CTA",
      category: "CTAs",
      quality: "Elite",
      layoutGrammar: ["inline", "text-cta-pair"],
      surfaceGrammar: ["minimal", "underline-accent"],
      motionSignature: ["hover-underline", "arrow-slide"],
      pairsWellWith: ["Content", "Features"],
      preview: "inline-cta"
    },
    // Navigation
    {
      id: "cmp_nav_001",
      name: "Floating Nav w/ Backdrop",
      category: "Navigation",
      quality: "Elite",
      layoutGrammar: ["horizontal", "floating"],
      surfaceGrammar: ["backdrop-blur", "border-subtle"],
      motionSignature: ["fade-down", "hover-lift"],
      pairsWellWith: ["Hero", "All Sections"],
      preview: "floating-nav"
    },
    {
      id: "cmp_nav_002",
      name: "Sidebar Nav",
      category: "Navigation",
      quality: "Elite",
      layoutGrammar: ["vertical", "fixed-left"],
      surfaceGrammar: ["solid-bg", "icon-labels"],
      motionSignature: ["expand-hover", "indicator-slide"],
      pairsWellWith: ["Dashboard", "App Layout"],
      preview: "sidebar-nav"
    },
    {
      id: "cmp_nav_003",
      name: "Mega Menu Nav",
      category: "Navigation",
      quality: "Elite",
      layoutGrammar: ["horizontal", "dropdown-grid"],
      surfaceGrammar: ["glass", "grid-layout"],
      motionSignature: ["fade-down", "stagger-children"],
      pairsWellWith: ["Hero", "Complex Sites"],
      preview: "mega-nav"
    },
    // Pricing
    {
      id: "cmp_pricing_001",
      name: "Bento Pricing Grid",
      category: "Pricing",
      quality: "Elite",
      layoutGrammar: ["three-column", "center-elevated"],
      surfaceGrammar: ["glass", "spotlight"],
      motionSignature: ["fade-up", "hover-lift"],
      pairsWellWith: ["Hero", "FAQ", "CTA"],
      preview: "bento-pricing"
    },
    {
      id: "cmp_pricing_002",
      name: "Toggle Pricing",
      category: "Pricing",
      quality: "Elite",
      layoutGrammar: ["toggle-switch", "two-tier"],
      surfaceGrammar: ["cards", "toggle-accent"],
      motionSignature: ["fade-in", "number-morph"],
      pairsWellWith: ["Hero", "Testimonials"],
      preview: "toggle-pricing"
    },
    {
      id: "cmp_pricing_003",
      name: "Comparison Table",
      category: "Pricing",
      quality: "Elite",
      layoutGrammar: ["table-grid", "sticky-header"],
      surfaceGrammar: ["alternating-rows", "highlight-column"],
      motionSignature: ["fade-up", "row-hover"],
      pairsWellWith: ["Features", "FAQ"],
      preview: "comparison-pricing"
    },
    // Features
    {
      id: "cmp_feature_001",
      name: "Icon Feature Grid",
      category: "Features",
      quality: "Elite",
      layoutGrammar: ["grid", "icon-heading"],
      surfaceGrammar: ["cards", "icon-accent"],
      motionSignature: ["fade-up", "scale-in"],
      pairsWellWith: ["Hero", "CTA", "Pricing"],
      preview: "icon-features"
    },
    {
      id: "cmp_feature_002",
      name: "Alternating Features",
      category: "Features",
      quality: "Elite",
      layoutGrammar: ["alternating", "image-text-split"],
      surfaceGrammar: ["clean", "image-visual"],
      motionSignature: ["fade-up", "image-parallax"],
      pairsWellWith: ["Hero", "Testimonials"],
      preview: "alternating-features"
    },
    {
      id: "cmp_feature_003",
      name: "Bento Feature Cards",
      category: "Features",
      quality: "Elite",
      layoutGrammar: ["bento", "varied-sizes"],
      surfaceGrammar: ["glass", "gradient-hover"],
      motionSignature: ["stagger-in", "hover-glow"],
      pairsWellWith: ["Hero", "Pricing"],
      preview: "bento-features"
    },
    // Testimonials
    {
      id: "cmp_testimonial_001",
      name: "Carousel Testimonials",
      category: "Testimonials",
      quality: "Elite",
      layoutGrammar: ["carousel", "centered-card"],
      surfaceGrammar: ["glass", "avatar-quote"],
      motionSignature: ["slide", "fade-transition"],
      pairsWellWith: ["Pricing", "CTA"],
      preview: "carousel-testimonials"
    },
    {
      id: "cmp_testimonial_002",
      name: "Grid Testimonials",
      category: "Testimonials",
      quality: "Elite",
      layoutGrammar: ["masonry", "varied-heights"],
      surfaceGrammar: ["cards", "quote-marks"],
      motionSignature: ["fade-up", "hover-lift"],
      pairsWellWith: ["Features", "Pricing"],
      preview: "grid-testimonials"
    },
    // Footer
    {
      id: "cmp_footer_001",
      name: "Minimal Footer",
      category: "Footer",
      quality: "Elite",
      layoutGrammar: ["multi-column", "social-icons"],
      surfaceGrammar: ["matte", "border-top"],
      motionSignature: ["fade-up"],
      pairsWellWith: ["All Sections"],
      preview: "minimal-footer"
    },
    {
      id: "cmp_footer_002",
      name: "Newsletter Footer",
      category: "Footer",
      quality: "Elite",
      layoutGrammar: ["newsletter-top", "links-below"],
      surfaceGrammar: ["gradient-section", "input-inline"],
      motionSignature: ["fade-up", "input-focus"],
      pairsWellWith: ["CTA", "All Sections"],
      preview: "newsletter-footer"
    },
    // Forms
    {
      id: "cmp_form_001",
      name: "Contact Form Glass",
      category: "Forms",
      quality: "Elite",
      layoutGrammar: ["vertical-stack", "label-above"],
      surfaceGrammar: ["glass", "focus-glow"],
      motionSignature: ["fade-up", "input-float"],
      pairsWellWith: ["Contact Section", "CTA"],
      preview: "glass-form"
    },
    {
      id: "cmp_form_002",
      name: "Multi-Step Form",
      category: "Forms",
      quality: "Elite",
      layoutGrammar: ["wizard", "progress-bar"],
      surfaceGrammar: ["cards", "step-indicator"],
      motionSignature: ["slide-transition", "progress-animate"],
      pairsWellWith: ["Onboarding", "Signup"],
      preview: "multistep-form"
    }
  ];

  // Expanded Motion Effects
  const motionEffects = {
    'fade-up': {
      initial: { opacity: 0, y: 20 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.5 }
    },
    'fade-down': {
      initial: { opacity: 0, y: -20 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.4 }
    },
    'scale-in': {
      initial: { opacity: 0, scale: 0.9 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: 0.4 }
    },
    'hover-lift': {
      whileHover: { y: -4, scale: 1.02 },
      transition: { duration: 0.2 }
    },
    'magnetic': {
      whileHover: { scale: 1.05 },
      whileTap: { scale: 0.95 },
      transition: { type: "spring", stiffness: 400 }
    },
    'reveal-words': {
      initial: { opacity: 0, y: 10 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.3 }
    },
    'slide-in': {
      initial: { opacity: 0, x: -20 },
      animate: { opacity: 1, x: 0 },
      transition: { duration: 0.4 }
    },
    'pulse': {
      animate: { scale: [1, 1.05, 1] },
      transition: { duration: 2, repeat: Infinity }
    },
    'glow': {
      animate: { boxShadow: ["0 0 0 0 rgba(139, 92, 246, 0)", "0 0 20px 4px rgba(139, 92, 246, 0.4)", "0 0 0 0 rgba(139, 92, 246, 0)"] },
      transition: { duration: 2, repeat: Infinity }
    },
    'parallax': {
      whileInView: { y: [0, -20, 0] },
      transition: { duration: 3, repeat: Infinity }
    }
  };

  const analyzeProject = async () => {
    setAnalyzing(true);
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    setAnalysisResults({
      totalComponents: 12,
      lowQuality: [
        {
          current: "Generic Bootstrap Hero",
          issue: "Template smell, no hierarchy, cluttered CTA layout",
          severity: "high",
          replacement: componentCatalog[0],
          impact: "+85% engagement"
        },
        {
          current: "Default Material-UI Card",
          issue: "Heavy shadows, 2018 aesthetic, no motion",
          severity: "medium",
          replacement: componentCatalog[3],
          impact: "+45% click-through"
        },
        {
          current: "Static Header Bar",
          issue: "No depth, boring, takes too much space",
          severity: "low",
          replacement: componentCatalog[6],
          impact: "+30% scroll depth"
        }
      ],
      potentialLift: "156%",
      timeToImplement: "15 minutes"
    });
    
    setAnalyzing(false);
  };

  const handleCopy = (type, content) => {
    navigator.clipboard.writeText(content);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const toggleFavorite = (compId) => {
    setFavorites(prev => 
      prev.includes(compId) 
        ? prev.filter(id => id !== compId)
        : [...prev, compId]
    );
  };

  const generateCode = (component, genome) => {
    const g = genomes[genome];
    return `import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

// Genome: ${g.name} - "${g.thesis}"
// Component: ${component.name}

const ${component.name.replace(/\s+/g, '')} = () => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      style={{
        '--radius-sm': '${g.tokens["--radius-sm"]}',
        '--radius-md': '${g.tokens["--radius-md"]}',
        '--radius-lg': '${g.tokens["--radius-lg"]}',
        '--surface-0': '${g.tokens["--surface-0"]}',
        '--surface-1': '${g.tokens["--surface-1"]}',
        '--accent': '${g.tokens["--accent"]}',
        '--text-1': '${g.tokens["--text-1"]}',
      }}
      className="relative p-8 rounded-[var(--radius-lg)]"
      style={{ background: 'var(--surface-1)', color: 'var(--text-1)' }}
    >
      {/* ${component.category} Component */}
      {/* Layout: ${component.layoutGrammar.join(', ')} */}
      {/* Motion: ${component.motionSignature.join(', ')} */}
      
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl font-bold mb-4">
          ${component.name}
        </h2>
        <p className="text-lg mb-6" style={{ color: 'var(--text-2)' }}>
          Built with ${g.name} genome following constitution laws.
        </p>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-6 py-3 rounded-[var(--radius-md)] font-semibold"
          style={{ background: 'var(--accent)', color: 'white' }}
        >
          Call to Action
        </motion.button>
      </div>
    </motion.section>
  );
};

export default ${component.name.replace(/\s+/g, '')};`;
  };

  const generatePrompt = (component, genome) => {
    const g = genomes[genome];
    return `Create a ${component.category} component: ${component.name}

STYLE GENOME: ${g.name}
Thesis: "${g.thesis}"
Material: ${g.material} | Motion: ${g.motion} | Color: ${g.color}

LAYOUT GRAMMAR:
${component.layoutGrammar.map(l => `- ${l}`).join('\n')}

SURFACE TREATMENT:
${component.surfaceGrammar.map(s => `- ${s}`).join('\n')}

MOTION SIGNATURE:
${component.motionSignature.map(m => `- ${m}`).join('\n')}

DESIGN TOKENS:
${Object.entries(g.tokens).map(([k, v]) => `${k}: ${v}`).join('\n')}

REQUIREMENTS:
- Use React with TypeScript
- Tailwind CSS for styling
- Framer Motion for animations
- lucide-react for icons
- Responsive design (mobile-first)
- Accessible (WCAG AA)
- Performance optimized

Build this component following all constitutional rules.`;
  };

  const createMixedGenome = () => {
    const materials = { glass: "smoked-glass + soft polymer", paper: "paper + ink", matte: "matte-black + sharp edges", concrete: "concrete + soft curves" };
    const motions = { inertial: "easeOut", deliberate: "easeInOut", snappy: "linear", bouncy: "spring" };
    const colors = { "cool-spectral": "rgb(139, 92, 246)", "warm-earth": "rgb(184, 92, 56)", neon: "rgb(0, 255, 255)", coral: "rgb(255, 107, 107)" };
    
    return {
      name: "Custom Mix",
      thesis: "Your unique design vision",
      material: genomeMixer.material,
      motion: genomeMixer.motion,
      color: genomeMixer.color,
      tokens: {
        "--accent": colors[genomeMixer.color] || "rgb(139, 92, 246)"
      }
    };
  };

  const filteredComponents = componentCatalog.filter(comp => {
    const matchesSearch = comp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         comp.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || comp.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const categories = [...new Set(componentCatalog.map(c => c.category))];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 text-white">
      {/* Landing Page */}
      {currentView === 'landing' && (
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-fuchsia-500/20 rounded-full blur-3xl" />
          </div>

          <motion.nav
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-white/5 backdrop-blur-xl border border-white/10 px-8 py-4 rounded-full"
          >
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-2">
                <Brain className="w-6 h-6 text-violet-400" />
                <span className="font-bold">Vibecoder</span>
              </div>
              <button 
                onClick={() => setCurrentView('analyze')}
                className="px-6 py-2 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full text-sm font-semibold hover:shadow-lg hover:shadow-violet-500/50 transition-all"
              >
                Analyze Your Site
              </button>
            </div>
          </motion.nav>

          <div className="relative min-h-screen flex items-center justify-center px-6 py-24">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-5xl mx-auto text-center"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="inline-block mb-6 px-4 py-2 bg-violet-500/10 border border-violet-500/30 rounded-full"
              >
                <span className="text-violet-300 text-sm font-semibold">20+ Elite Components • 6 Style Genomes • Infinite Variants</span>
              </motion.div>

              <h1 className="text-7xl md:text-8xl font-bold mb-8 leading-tight">
                <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-violet-400 bg-clip-text text-transparent">
                  Turn Mid UI
                </span>
                <br />
                <span className="text-white">Into Elite Craft</span>
              </h1>

              <p className="text-xl md:text-2xl text-slate-300 mb-12 max-w-3xl mx-auto leading-relaxed">
                Paste your site URL. We identify low-effort components and propose 
                <span className="text-violet-400 font-semibold"> elite replacements</span> from 
                our 21st.dev-inspired catalog. Copy code, paste, done.
              </p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4"
              >
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentView('analyze')}
                  className="px-10 py-5 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-2xl text-lg font-bold shadow-2xl shadow-violet-500/50 flex items-center gap-3"
                >
                  <Wand2 className="w-6 h-6" />
                  Analyze Your Site Now
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentView('catalog')}
                  className="px-10 py-5 bg-white/5 backdrop-blur border border-white/10 rounded-2xl text-lg font-semibold hover:bg-white/10 transition-all flex items-center gap-3"
                >
                  <Eye className="w-6 h-6" />
                  Browse Catalog
                </motion.button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="mt-20 grid grid-cols-3 gap-8 max-w-2xl mx-auto"
              >
                {[
                  { value: "20+", label: "Elite Components" },
                  { value: "<15min", label: "To Implement" },
                  { value: "100%", label: "Constitutional" }
                ].map((stat, i) => (
                  <div key={i} className="text-center">
                    <div className="text-4xl font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent mb-2">
                      {stat.value}
                    </div>
                    <div className="text-slate-400 text-sm">{stat.label}</div>
                  </div>
                ))}
              </motion.div>
            </motion.div>
          </div>

          <div className="relative max-w-7xl mx-auto px-6 py-24">
            <div className="text-center mb-16">
              <h2 className="text-5xl font-bold mb-4">How It Works</h2>
              <p className="text-xl text-slate-400">Three steps to elite UI</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: <Globe className="w-8 h-8" />,
                  title: "1. Paste URL or Upload",
                  desc: "Drop your site URL or upload your project ZIP. We'll scan every component."
                },
                {
                  icon: <Brain className="w-8 h-8" />,
                  title: "2. AI Identifies Mid",
                  desc: "Our Design Critic spots template smell, poor hierarchy, and dated patterns."
                },
                {
                  icon: <Sparkles className="w-8 h-8" />,
                  title: "3. Get Elite Replacements",
                  desc: "Copy code, prompts, or UI JSON. Paste into your project. Done."
                }
              ].map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.2 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-8 hover:border-violet-500/50 transition-all"
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-2xl flex items-center justify-center mb-6 text-white">
                    {step.icon}
                  </div>
                  <h3 className="text-2xl font-bold mb-3">{step.title}</h3>
                  <p className="text-slate-400 leading-relaxed">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Analyze Tab */}
      {currentView === 'analyze' && (
        <div className="min-h-screen p-6">
          <div className="max-w-5xl mx-auto py-12">
            <button
              onClick={() => setCurrentView('landing')}
              className="mb-8 text-slate-400 hover:text-white transition-colors flex items-center gap-2"
            >
              ← Back to Home
            </button>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-900/50 backdrop-blur rounded-2xl p-8 border border-slate-800"
            >
              <div className="flex items-center gap-3 mb-6">
                <Wand2 className="w-8 h-8 text-violet-400" />
                <h1 className="text-3xl font-bold">Analyze Your Project</h1>
              </div>

              {!analysisResults ? (
                <>
                  <p className="text-slate-400 mb-8">
                    Paste your site URL or upload your project. We'll identify low-quality components 
                    and suggest elite replacements from our constitutional catalog.
                  </p>

                  <div className="space-y-4 mb-6">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-300">Site URL</label>
                      <div className="flex gap-3">
                        <input
                          type="url"
                          value={analysisInput}
                          onChange={(e) => setAnalysisInput(e.target.value)}
                          placeholder="https://yoursite.com"
                          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-slate-200 placeholder-slate-500"
                        />
                        <button
                          onClick={analyzeProject}
                          disabled={analyzing || !analysisInput}
                          className="px-6 py-3 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-lg font-semibold hover:shadow-lg hover:shadow-violet-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                          {analyzing ? (
                            <>
                              <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                              >
                                <Brain className="w-5 h-5" />
                              </motion.div>
                              Analyzing...
                            </>
                          ) : (
                            <>
                              <Zap className="w-5 h-5" />
                              Analyze
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="text-center text-slate-500 text-sm">or</div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-300">Upload Project</label>
                      <div className="border-2 border-dashed border-slate-700 rounded-lg p-8 text-center hover:border-violet-500/50 transition-all cursor-pointer">
                        <Upload className="w-12 h-12 text-slate-500 mx-auto mb-3" />
                        <p className="text-slate-400 mb-1">Drop your project ZIP here</p>
                        <p className="text-slate-600 text-sm">or click to browse</p>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                      <p className="text-slate-400 text-sm mb-1">Found Issues</p>
                      <p className="text-3xl font-bold text-red-400">{analysisResults.lowQuality.length}</p>
                    </div>
                    <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                      <p className="text-slate-400 text-sm mb-1">Potential Lift</p>
                      <p className="text-3xl font-bold text-green-400">+{analysisResults.potentialLift}</p>
                    </div>
                    <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                      <p className="text-slate-400 text-sm mb-1">Time to Fix</p>
                      <p className="text-3xl font-bold text-violet-400">{analysisResults.timeToImplement}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xl font-bold">Recommended Upgrades</h3>
                    {analysisResults.lowQuality.map((issue, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden"
                      >
                        <div className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <AlertTriangle className={`w-5 h-5 ${
                                  issue.severity === 'high' ? 'text-red-400' : 
                                  issue.severity === 'medium' ? 'text-amber-400' : 'text-yellow-400'
                                }`} />
                                <h4 className="font-bold text-lg">{issue.current}</h4>
                              </div>
                              <p className="text-slate-400 text-sm mb-3">{issue.issue}</p>
                              <div className="flex items-center gap-4 text-sm">
                                <span className="text-green-400 flex items-center gap-1">
                                  <TrendingUp className="w-4 h-4" />
                                  {issue.impact}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <p className="text-xs text-slate-500 mb-1">Replacement</p>
                                <p className="font-semibold text-violet-300">{issue.replacement.name}</p>
                              </div>
                              <button
                                onClick={() => {
                                  setSelectedComponent(issue.replacement);
                                  setCurrentView('catalog');
                                }}
                                className="px-4 py-2 bg-violet-500/20 text-violet-300 rounded-lg hover:bg-violet-500/30 transition-all text-sm font-semibold"
                              >
                                View Details →
                              </button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {issue.replacement.motionSignature.map(m => (
                                <span key={m} className="px-2 py-1 bg-violet-500/20 text-violet-300 rounded text-xs">
                                  {m}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <button
                    onClick={() => setAnalysisResults(null)}
                    className="w-full py-3 bg-slate-800 hover:bg-slate-700 rounded-lg transition-all"
                  >
                    Analyze Another Project
                  </button>
                </motion.div>
              )}
            </motion.div>
          </div>
        </div>
      )}

      {/* Catalog Tab */}
      {currentView === 'catalog' && (
        <div className="min-h-screen p-6">
          <div className="max-w-7xl mx-auto py-12">
            <button
              onClick={() => setCurrentView('landing')}
              className="mb-8 text-slate-400 hover:text-white transition-colors flex items-center gap-2"
            >
              ← Back to Home
            </button>

            {!selectedComponent ? (
              <>
                <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-4xl font-bold mb-2">Component Catalog</h1>
                    <p className="text-slate-400">{filteredComponents.length} elite components available</p>
                  </div>
                  
                  <div className="flex gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search components..."
                        className="pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 w-64"
                      />
                    </div>
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200"
                    >
                      <option value="all">All Categories</option>
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredComponents.map((comp, i) => (
                    <motion.div
                      key={comp.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="group bg-slate-900/50 backdrop-blur rounded-xl border border-slate-800 overflow-hidden hover:border-violet-500/50 transition-all"
                    >
                      <div className="relative h-40 bg-gradient-to-br from-violet-900/50 to-fuchsia-900/50 flex items-center justify-center overflow-hidden">
                        <Sparkles className="w-12 h-12 text-white/30 group-hover:text-white/50 transition-colors" />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent" />
                        <button
                          onClick={() => toggleFavorite(comp.id)}
                          className="absolute top-3 right-3 p-2 bg-slate-900/80 backdrop-blur rounded-lg hover:bg-slate-800 transition-all"
                        >
                          <Heart className={`w-5 h-5 ${favorites.includes(comp.id) ? 'fill-red-400 text-red-400' : 'text-slate-400'}`} />
                        </button>
                      </div>
                      <div className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-white">{comp.name}</h3>
                          <span className="px-2 py-1 bg-green-500/20 text-green-300 rounded text-xs font-semibold">
                            {comp.quality}
                          </span>
                        </div>
                        <p className="text-sm text-slate-400 mb-3">{comp.category}</p>
                        <div className="flex flex-wrap gap-1 mb-3">
                          {comp.motionSignature.slice(0, 2).map(m => (
                            <span key={m} className="px-2 py-1 bg-violet-500/20 text-violet-300 rounded text-xs">
                              {m}
                            </span>
                          ))}
                        </div>
                        <button
                          onClick={() => setSelectedComponent(comp)}
                          className="w-full py-2 bg-violet-500/20 text-violet-300 rounded-lg hover:bg-violet-500/30 transition-all text-sm font-semibold"
                        >
                          View Details →
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-slate-900/50 backdrop-blur rounded-2xl border border-slate-800 overflow-hidden"
              >
                <div className="p-6 border-b border-slate-800">
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-3xl font-bold mb-2">{selectedComponent.name}</h2>
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 bg-green-500/20 text-green-300 rounded-full text-sm font-semibold">
                          {selectedComponent.quality}
                        </span>
                        <span className="text-slate-400">{selectedComponent.category}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedComponent(null)}
                      className="text-slate-400 hover:text-white transition-colors text-xl"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-slate-500 mb-2">Layout Grammar</p>
                      <div className="flex flex-wrap gap-1">
                        {selectedComponent.layoutGrammar.map(g => (
                          <span key={g} className="px-2 py-1 bg-violet-500/20 text-violet-300 rounded text-xs">
                            {g}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-2">Surface Grammar</p>
                      <div className="flex flex-wrap gap-1">
                        