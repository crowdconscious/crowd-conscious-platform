# 🔧 **ENVIRONMENT VARIABLES FOR PRODUCTION DEPLOYMENT**

## **Required Environment Variables for Vercel:**

Copy these into your Vercel deployment settings:

### **🗄️ Supabase Database (REQUIRED)**

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### **🗺️ Google Maps API (REQUIRED)**

```
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

### **💳 Stripe Payment Processing (OPTIONAL - for payments)**

```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_your-stripe-publishable-key
STRIPE_SECRET_KEY=sk_live_your-stripe-secret-key
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret
```

### **📧 SendGrid Email Service (OPTIONAL - for emails)**

```
SENDGRID_API_KEY=SG.your-sendgrid-api-key
EMAIL_FROM=noreply@yourdomain.com
SENDGRID_TEMPLATE_WELCOME=d-your-welcome-template-id
SENDGRID_TEMPLATE_RESET=d-your-reset-template-id
```

### **🔐 NextAuth (OPTIONAL - for enhanced auth)**

```
NEXTAUTH_SECRET=your-nextauth-secret-string
NEXTAUTH_URL=https://your-domain.vercel.app
```

---

## **🚀 DEPLOYMENT STEPS:**

### **Step 1: Get Your Current Values**

Your Supabase and Google Maps keys are already configured locally. You can find them in your Supabase dashboard and Google Cloud Console.

### **Step 2: Configure Vercel**

1. After connecting your GitHub repo to Vercel
2. Go to **Settings** → **Environment Variables**
3. Add each variable above with your actual values
4. Set **Environment** to "Production, Preview, Development"

### **Step 3: Database Setup**

Your production Supabase database will need the schema migrations. We'll run these after deployment.

---

## **✅ MINIMUM REQUIRED FOR LAUNCH:**

- ✅ `NEXT_PUBLIC_SUPABASE_URL`
- ✅ `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- ✅ `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`

**Stripe and SendGrid can be added later for payments and emails.**

---

## **🔍 How to Find Your Values:**

### **Supabase:**

1. Go to https://supabase.com/dashboard
2. Select your project
3. Go to **Settings** → **API**
4. Copy "Project URL" and "anon public" key

### **Google Maps:**

1. Go to https://console.cloud.google.com
2. Enable Maps JavaScript API
3. Create API key
4. Restrict to your domain for security

---

## **🎯 Ready to Deploy!**

Once you have these 3 minimum variables, your app will work in production!
