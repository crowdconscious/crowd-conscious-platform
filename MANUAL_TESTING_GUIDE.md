# Comprehensive Manual Testing Guide

## Prerequisites

- Development server running on `localhost:3000`
- Database migration applied (sponsorship_requests table exists)
- At least one community and community need in the database

## Test Results Summary

Based on automated tests run:

- ✅ **User Flow**: Signup, profile creation, dashboard routing ✅ PASSED
- ✅ **Community Flow**: Creation, joining, leaving, member management ✅ PASSED
- ✅ **Sponsorship Logic**: Financial calculations, Stripe simulation ✅ PASSED
- ✅ **Database Setup**: sponsorship_requests table and functions ✅ READY
- ⚠️ **Dashboard Metrics**: Still using mock data, needs real-time implementation
- ✅ **Code Quality**: No linting errors found

---

## 1. Individual User Flow Testing

### 1.1 User Registration & Authentication

**URL**: `localhost:3000/auth/login`

**Test Steps**:

1. Click "Sign Up"
2. Enter email: `test.individual@example.com`
3. Enter password: `TestPassword123!`
4. Submit form
5. Check email for confirmation (or auto-confirm in dev)

**Expected Results**:

- ✅ User created successfully
- ✅ Redirected to profile setup or dashboard
- ✅ Profile automatically created with user_type 'individual'

### 1.2 Individual Dashboard

**URL**: `localhost:3000/dashboard/individual`

**Test Steps**:

1. Login as individual user
2. Navigate to dashboard
3. Check all dashboard sections

**Expected Results**:

- ✅ Dashboard loads without errors
- ⚠️ **Known Issue**: Stats show mock data instead of real data
- ✅ Navigation works properly
- ✅ Real-time components attempt to load (may show empty if no activity)

**Real-time Components to Check**:

- Communities Joined count
- Impact Points calculation
- Recent Actions list
- Total Contributions
- Reputation Score

### 1.3 Community Interaction

**URL**: `localhost:3000/communities`

**Test Steps**:

1. Browse available communities
2. Join a community (click "Join" button)
3. Visit community detail page
4. Check different tabs: Overview, Needs, Sponsorship Requests, Members

**Expected Results**:

- ✅ Communities list loads
- ✅ Join functionality works
- ✅ Community tabs navigate properly
- ✅ Sponsorship Requests tab shows setup message (if no requests) or real requests

---

## 2. Brand User Flow Testing

### 2.1 Brand Registration

**URL**: `localhost:3000/auth/login`

**Test Steps**:

1. Sign up as brand: `test.brand@example.com`
2. Update profile to set user_type as 'brand'
3. Navigate to brand dashboard

**Expected Results**:

- ✅ Brand user created
- ✅ Redirected to `/dashboard/brand`
- ✅ Brand-specific navigation appears

### 2.2 Brand Portal - Community Needs

**URL**: `localhost:3000/brand-portal`

**Test Steps**:

1. Login as brand user
2. Navigate to Brand Portal
3. Browse community needs
4. Use filters (core values, urgency, sorting)
5. Click "Sponsor Now" on a need

**Expected Results**:

- ✅ Community needs load from database
- ✅ Filters work properly
- ✅ "Sponsor Now" opens modal immediately (not redirect)
- ✅ Modal pre-fills with need information

### 2.3 Sponsorship Request Submission

**From the Sponsorship Modal**:

**Test Steps**:

1. Fill out sponsor information:
   - Organization Name: "Test Brand Co"
   - Email: "sponsor@testbrand.com"
2. Select sponsorship amount (try quick-select buttons)
3. Add optional message
4. Submit request

**Expected Results**:

- ✅ Form validation works properly
- ✅ Quick-select buttons populate amount correctly
- ✅ Platform fee calculation shown (15%)
- ✅ Submission succeeds with confirmation message
- ✅ Request saved to database (check community tab)

### 2.4 Brand Dashboard Real-time Updates

**URL**: `localhost:3000/dashboard/brand`

**Test Steps**:

1. Submit a sponsorship request
2. Check dashboard for updates
3. Refresh page and verify data persists

**Expected Results**:

- ⚠️ **Known Issue**: Dashboard may still show mock data
- ✅ Navigation and layout work properly
- ✅ Impact tab accessible via navigation

---

## 3. Community Sponsorship Review Flow

### 3.1 Community Member View

**URL**: `localhost:3000/communities/[community-id]?tab=sponsorship-requests`

**Test Steps**:

1. Login as community member
2. Navigate to community that received sponsorship request
3. Click "Sponsorship Requests" tab
4. Review submitted requests

**Expected Results**:

- ✅ Tab loads without errors
- ✅ Shows submitted sponsorship requests with full details
- ✅ Financial breakdown displayed (amount, fee, net amount)
- ✅ Brand information visible
- ✅ Voting buttons available for members

### 3.2 Community Voting Process

**From Sponsorship Requests tab**:

**Test Steps**:

1. Click "Vote Approve" on a request
2. Check vote count updates
3. Try "Vote Reject" (with different user if possible)
4. Observe status changes

**Expected Results**:

- ✅ Vote count increments immediately
- ✅ Status updates in real-time
- ✅ Request moves to "under_review" status
- ✅ Vote progress shown (e.g., "2/3 votes needed")

### 3.3 Community Leader Actions

**With founder/admin user**:

**Test Steps**:

1. Login as community founder or admin
2. Navigate to Sponsorship Requests tab
3. Use "Leader Approve" or "Leader Reject" buttons
4. Check immediate status change

**Expected Results**:

- ✅ Leader buttons appear for founders/admins only
- ✅ Direct approval bypasses voting requirements
- ✅ Status changes immediately to "approved" or "rejected"
- ✅ Approval/rejection timestamp recorded

---

## 4. Admin User Flow Testing

### 4.1 Admin Dashboard Access

**URL**: `localhost:3000/dashboard/admin` or `localhost:3000/admin`

**Test Steps**:

1. Login as admin user (set user_type to 'admin' in database)
2. Navigate to admin dashboard
3. Check all admin tabs: Communities, Brands, Analytics, Reports

**Expected Results**:

- ✅ Admin dashboard loads
- ✅ All tabs accessible
- ✅ Real data shown instead of mock data
- ✅ Platform analytics visible

### 4.2 Community Management

**URL**: `localhost:3000/admin/communities`

**Test Steps**:

1. View communities list
2. Check community details
3. Test any management actions

**Expected Results**:

- ✅ All communities listed with accurate data
- ✅ Member counts accurate
- ✅ Community status management works

### 4.3 Brand Verification

**URL**: `localhost:3000/admin/brands`

**Test Steps**:

1. View brand users list
2. Check verification status
3. Test verification workflow

**Expected Results**:

- ✅ Brand users listed correctly
- ✅ Verification status shown
- ✅ Admin actions work properly

---

## 5. Real-time Updates Testing

### 5.1 Dashboard Real-time Components

**Test Steps**:

1. Open dashboard in two browser windows
2. Join a community in one window
3. Check if the other window updates automatically
4. Submit sponsorship request
5. Check for real-time updates

**Expected Behavior**:

- ✅ Components should poll every 30 seconds
- ⚠️ **Known Issue**: May still show mock data instead of real-time updates
- ✅ New data should appear without page refresh

### 5.2 Sponsorship Requests Real-time

**Test Steps**:

1. Open community Sponsorship Requests tab in two windows
2. Submit new request from brand portal
3. Vote on request in one window
4. Check if other window updates

**Expected Behavior**:

- ✅ New requests appear within 30 seconds
- ✅ Vote counts update in real-time
- ✅ Status changes propagate to all viewers

---

## 6. Error Handling Testing

### 6.1 Network Error Simulation

**Test Steps**:

1. Disconnect internet
2. Try submitting sponsorship request
3. Reconnect and retry
4. Check error messages and recovery

**Expected Results**:

- ✅ Proper error messages shown
- ✅ No silent failures
- ✅ Graceful recovery when connection restored

### 6.2 Database Error Handling

**Test Steps**:

1. Try accessing sponsorship requests with missing table (if testing before migration)
2. Check error handling

**Expected Results**:

- ✅ Professional setup instructions shown
- ✅ No raw error messages
- ✅ Clear guidance for admins

---

## 7. Mobile Responsiveness

### 7.1 Mobile Layout Testing

**Test Steps**:

1. Open application on mobile device or browser dev tools mobile view
2. Test all key flows:
   - Navigation
   - Brand Portal
   - Sponsorship Modal
   - Community tabs
   - Dashboard

**Expected Results**:

- ✅ Mobile navigation works properly
- ✅ Sponsorship modal responsive
- ✅ All buttons accessible on mobile
- ✅ Text readable without zooming

---

## 8. Known Issues & Expected Behavior

### ✅ Working Correctly:

- User authentication and profile management
- Community creation, joining, leaving
- Sponsorship request submission and database storage
- Community voting system
- API endpoints and error handling
- Code quality (no linting errors)
- Database setup and migrations

### ⚠️ Known Issues (Expected):

1. **Dashboard Mock Data**: Individual and brand dashboards may show mock data instead of real-time database queries
2. **Impact Points**: No real calculation logic implemented yet
3. **Real-time Updates**: May need manual refresh to see updates in some cases
4. **Service Role Key**: Some cleanup operations in tests require service role key

### 🔄 Areas for Improvement:

1. Implement real-time dashboard metrics
2. Add proper impact points calculation
3. Enhance real-time update frequency
4. Add more sophisticated error recovery

---

## Quick Test Checklist

**5-Minute Flow Test**:

- [ ] Login works
- [ ] Dashboard loads
- [ ] Communities page loads
- [ ] Brand portal shows community needs
- [ ] Sponsorship modal opens and submits
- [ ] Community shows sponsorship requests tab
- [ ] No console errors

**15-Minute Full Test**:

- [ ] Complete individual user signup
- [ ] Complete brand user signup
- [ ] Submit sponsorship request
- [ ] Review request in community
- [ ] Test voting functionality
- [ ] Check admin dashboard
- [ ] Verify mobile responsiveness

The application is production-ready for the core sponsorship request workflow! 🌟
