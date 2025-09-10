# Critical User Flow Testing Guide

## 🧪 Testing Instructions

Before deploying to production, manually test these critical user journeys to ensure everything works correctly.

---

## 1. Individual User Journey

### Sign Up as Individual
- [ ] Go to `/signup`
- [ ] Choose "Individual" user type
- [ ] Fill out registration form
- [ ] Verify email confirmation works
- [ ] Check profile creation in database

### Join Community
- [ ] Browse communities on `/communities`
- [ ] Click "Join Community" on a community
- [ ] If community has application questions, fill them out
- [ ] Check application status in database
- [ ] Test community admin approval process

### Participate in Action
- [ ] View community actions on community page
- [ ] Click "Participate" on an action
- [ ] Complete any required forms
- [ ] Check participation is recorded
- [ ] Verify points/rewards are awarded

---

## 2. Brand User Journey

### Sign Up as Brand
- [ ] Go to `/signup`
- [ ] Choose "Brand" user type
- [ ] Complete brand registration
- [ ] Upload brand logo and details
- [ ] Verify brand profile is created

### Add Business Location
- [ ] Go to brand dashboard
- [ ] Add business location with address
- [ ] Test address geocoding (requires Google Maps API)
- [ ] Verify location appears on map
- [ ] Check location data in database

### Sponsor Community Need
- [ ] Browse community needs
- [ ] Click "Sponsor" on a need
- [ ] Complete sponsorship form
- [ ] Test payment processing (if implemented)
- [ ] Verify sponsorship is recorded

### Apply for Certification
- [ ] Go to certifications page
- [ ] Choose a certification to apply for
- [ ] Complete certification questionnaire
- [ ] Submit application
- [ ] Test admin review process
- [ ] Verify certificate generation on approval

### Appear on Map
- [ ] After certification approval
- [ ] Check that business appears on `/map`
- [ ] Verify business details show in map popup
- [ ] Test filtering and search functionality

---

## 3. Community Creator Journey

### Create Community
- [ ] Use community creation wizard
- [ ] Fill out basic information step
- [ ] Add core values and mission
- [ ] Set membership rules
- [ ] Complete community setup
- [ ] Verify community is created and published

### Add Questionnaire
- [ ] Go to community settings
- [ ] Create membership application questions
- [ ] Test different question types
- [ ] Save questionnaire
- [ ] Test from applicant perspective

### Accept/Reject Members
- [ ] View pending applications
- [ ] Review applicant answers
- [ ] Accept some applications
- [ ] Reject others with reasons
- [ ] Verify members receive notifications
- [ ] Check member status updates

---

## 4. Action Creator Journey

### Create Action
- [ ] Go to community dashboard
- [ ] Create new action/initiative
- [ ] Set action details and requirements
- [ ] Define validation criteria
- [ ] Publish action
- [ ] Verify action appears to community members

### Get Validations
- [ ] Have community members participate
- [ ] Submit evidence/proof of completion
- [ ] Test validation workflow
- [ ] Check validator assignment
- [ ] Verify validation recording

### Complete Action
- [ ] Meet validation requirements
- [ ] Check action status updates
- [ ] Verify rewards distribution
- [ ] Test completion notifications
- [ ] Check impact metrics

---

## 🔧 Technical Testing

### Performance Testing
- [ ] Test with 100+ community members
- [ ] Load test map with many businesses
- [ ] Test image uploads (large files)
- [ ] Check mobile responsiveness
- [ ] Test offline behavior

### Error Scenarios
- [ ] Test network failures during form submission
- [ ] Try invalid file uploads
- [ ] Test expired session handling
- [ ] Check error boundary functionality
- [ ] Verify error logging to database

### Security Testing
- [ ] Try accessing other users' data
- [ ] Test SQL injection attempts
- [ ] Verify RLS policies work
- [ ] Test file upload security
- [ ] Check authentication bypass attempts

---

## 📊 Data Verification

After each test flow, verify in Supabase dashboard:

### User Tables
- [ ] `profiles` - User profiles created correctly
- [ ] `user_roles` - Admin roles assigned properly
- [ ] `user_tiers` - Tier assignments work

### Community Tables
- [ ] `certifications` - Communities created
- [ ] `community_members` - Memberships recorded
- [ ] `community_applications` - Applications tracked

### Business Tables
- [ ] `brands` - Brand profiles created
- [ ] `business_locations` - Locations geocoded correctly
- [ ] `business_certifications` - Certifications awarded

### Activity Tables
- [ ] `actions` - Actions created and tracked
- [ ] `action_validations` - Validations recorded
- [ ] `member_activities` - Points/rewards calculated

---

## 🚨 Common Issues to Watch For

1. **Authentication Redirects**: Check Site URL and Redirect URLs in Supabase
2. **Google Maps**: Ensure API key is valid and has correct permissions
3. **File Uploads**: Verify Supabase storage policies allow uploads
4. **Email Notifications**: Test in production email settings
5. **Payment Processing**: Verify Stripe webhooks in production
6. **Mobile Layout**: Check all forms work on small screens
7. **Loading States**: Ensure no infinite loading scenarios
8. **Error Handling**: Verify users get helpful error messages

---

## 📝 Test Results Template

```
## Test Session: [Date]

### Individual User Journey
- Sign up: ✅/❌ [Notes]
- Join community: ✅/❌ [Notes]
- Participate in action: ✅/❌ [Notes]

### Brand User Journey
- Brand signup: ✅/❌ [Notes]
- Add location: ✅/❌ [Notes]
- Sponsor need: ✅/❌ [Notes]
- Apply certification: ✅/❌ [Notes]
- Map appearance: ✅/❌ [Notes]

### Community Creator Journey
- Create community: ✅/❌ [Notes]
- Add questionnaire: ✅/❌ [Notes]
- Manage members: ✅/❌ [Notes]

### Action Creator Journey
- Create action: ✅/❌ [Notes]
- Get validations: ✅/❌ [Notes]
- Complete action: ✅/❌ [Notes]

### Issues Found:
[List any bugs or issues discovered]

### Recommendations:
[Suggested fixes or improvements]
```