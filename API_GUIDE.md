# 📡 API Guide - Disaster Reporting System

## Supabase Client Usage

Semua interaksi dengan database menggunakan Supabase Client.

### Import Client

```typescript
// Client Component
import { createClient } from '@/lib/supabase/client';

// Server Component
import { createClient } from '@/lib/supabase/server';
```

## 🔐 Authentication

### Register User

```typescript
const supabase = createClient();

const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password123',
  options: {
    data: {
      username: 'johndoe',
      full_name: 'John Doe',
      phone: '08123456789',
    },
  },
});
```

### Login

```typescript
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password123',
});

// Access user
const user = data.user;
const session = data.session;
```

### Logout

```typescript
await supabase.auth.signOut();
```

### Get Current User

```typescript
const { data: { user } } = await supabase.auth.getUser();
```

## 📝 Reports CRUD

### Create Report

```typescript
const supabase = createClient();
const { data: { user } } = await supabase.auth.getUser();

const { data, error } = await supabase
  .from('reports')
  .insert({
    user_id: user.id,
    disaster_type_id: 'uuid-here',
    title: 'Banjir di Jakarta Pusat',
    description: 'Air setinggi 1 meter...',
    location: 'Jl. Sudirman No. 123',
    location_point: 'POINT(106.8456 -6.2088)', // Optional
    severity: 'tinggi',
    image_url: '/storage/images/photo.jpg', // Optional
    contact_name: 'John Doe', // Optional
    contact_phone: '08123456789', // Optional
  })
  .select()
  .single();
```

### Get All Reports

```typescript
// Basic query
const { data: reports, error } = await supabase
  .from('reports')
  .select(`
    *,
    disaster_types (
      id,
      name,
      name_id,
      icon,
      color
    ),
    profiles (
      username,
      full_name
    )
  `)
  .order('created_at', { ascending: false });

// With filters
const { data: reports, error } = await supabase
  .from('reports')
  .select('*')
  .eq('status', 'pending')
  .eq('severity', 'kritis')
  .limit(10);
```

### Get Single Report

```typescript
const { data: report, error } = await supabase
  .from('reports')
  .select(`
    *,
    disaster_types (*),
    profiles (*)
  `)
  .eq('id', reportId)
  .single();
```

### Update Report

```typescript
const { data, error } = await supabase
  .from('reports')
  .update({
    status: 'verified',
    // other fields...
  })
  .eq('id', reportId)
  .select()
  .single();
```

### Delete Report

```typescript
const { error } = await supabase
  .from('reports')
  .delete()
  .eq('id', reportId);
```

## 💬 Comments

### Get Comments for Report

```typescript
const { data: comments, error } = await supabase
  .from('comments')
  .select(`
    *,
    profiles (
      username,
      full_name
    )
  `)
  .eq('report_id', reportId)
  .order('created_at', { ascending: false });
```

### Add Comment

```typescript
const { data: { user } } = await supabase.auth.getUser();

const { data, error } = await supabase
  .from('comments')
  .insert({
    report_id: reportId,
    user_id: user.id,
    comment: 'Situasi sudah membaik...',
  })
  .select()
  .single();
```

## 🗂️ Disaster Types

### Get All Disaster Types

```typescript
const { data: disasterTypes, error } = await supabase
  .from('disaster_types')
  .select('*')
  .order('name_id');
```

### Get Single Disaster Type

```typescript
const { data: disasterType, error } = await supabase
  .from('disaster_types')
  .select('*')
  .eq('id', disasterTypeId)
  .single();
```

## 📊 Statistics

### Get Report Statistics

```typescript
// Total reports
const { count, error } = await supabase
  .from('reports')
  .select('*', { count: 'exact', head: true });

// Reports by status
const { data: byStatus, error } = await supabase
  .from('reports')
  .select('status')
  .eq('status', 'pending');

// Reports by disaster type
const { data: byType, error } = await supabase
  .from('reports')
  .select(`
    disaster_type_id,
    disaster_types (name_id)
  `);
```

## 📁 File Upload (Storage)

### Upload Image

```typescript
const supabase = createClient();
const file = event.target.files[0];

// Generate unique filename
const fileExt = file.name.split('.').pop();
const fileName = `${user.id}-${Date.now()}.${fileExt}`;

// Upload
const { data, error } = await supabase.storage
  .from('report-images')
  .upload(fileName, file);

// Get public URL
const { data: { publicUrl } } = supabase.storage
  .from('report-images')
  .getPublicUrl(fileName);
```

### Delete Image

```typescript
const { data, error } = await supabase.storage
  .from('report-images')
  .remove(['path/to/image.jpg']);
```

## 🔍 Advanced Queries

### Filter by Multiple Conditions

```typescript
const { data, error } = await supabase
  .from('reports')
  .select('*')
  .eq('status', 'pending')
  .in('severity', ['tinggi', 'kritis'])
  .gte('created_at', '2024-01-01')
  .order('created_at', { ascending: false })
  .limit(20);
```

### Full Text Search

```typescript
const { data, error } = await supabase
  .from('reports')
  .select('*')
  .textSearch('title', 'banjir', {
    type: 'websearch',
    config: 'indonesian'
  });
```

### Geospatial Query (Near Location)

```typescript
// Find reports within 10km radius
const { data, error } = await supabase.rpc('nearby_reports', {
  lat: -6.2088,
  lng: 106.8456,
  radius_km: 10
});

// Note: Need to create this function in Supabase
```

## 🔄 Real-time Subscriptions

### Subscribe to New Reports

```typescript
const supabase = createClient();

const channel = supabase
  .channel('reports-channel')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'reports'
    },
    (payload) => {
      console.log('New report:', payload.new);
      // Update UI
    }
  )
  .subscribe();

// Cleanup
return () => {
  supabase.removeChannel(channel);
};
```

### Subscribe to Report Updates

```typescript
const channel = supabase
  .channel('report-updates')
  .on(
    'postgres_changes',
    {
      event: 'UPDATE',
      schema: 'public',
      table: 'reports',
      filter: `id=eq.${reportId}`
    },
    (payload) => {
      console.log('Report updated:', payload.new);
    }
  )
  .subscribe();
```

## 🛡️ Row Level Security (RLS)

### Current Policies

#### Reports Table
- **SELECT**: Public (anyone can view)
- **INSERT**: Authenticated users only
- **UPDATE**: Owner or Admin only
- **DELETE**: Owner or Admin only

#### Comments Table
- **SELECT**: Public
- **INSERT**: Authenticated users
- **DELETE**: Owner only

#### Profiles Table
- **SELECT**: Public
- **UPDATE**: Owner only

### Check Current User

```typescript
const { data: { user } } = await supabase.auth.getUser();

// Check if user owns the report
const isOwner = report.user_id === user?.id;

// Check user role
const isAdmin = user?.user_metadata?.role === 'admin';
```

## ⚠️ Error Handling

```typescript
try {
  const { data, error } = await supabase
    .from('reports')
    .select('*');

  if (error) {
    throw error;
  }

  // Handle success
  console.log(data);
} catch (error: any) {
  console.error('Error:', error.message);
  
  // Handle specific errors
  if (error.code === 'PGRST116') {
    console.error('No rows found');
  }
  if (error.code === '42501') {
    console.error('Permission denied');
  }
}
```

## 📝 TypeScript Types

```typescript
// Import generated types
import { Database } from '@/types/supabase';

// Use types
type Report = Database['public']['Tables']['reports']['Row'];
type ReportInsert = Database['public']['Tables']['reports']['Insert'];
type ReportUpdate = Database['public']['Tables']['reports']['Update'];

type DisasterType = Database['public']['Tables']['disaster_types']['Row'];
type Profile = Database['public']['Tables']['profiles']['Row'];
type Comment = Database['public']['Tables']['comments']['Row'];

// Usage
const createReport = async (report: ReportInsert) => {
  // ...
};
```

## 🔧 Utilities

### Format Date

```typescript
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};
```

### Get Severity Color

```typescript
const getSeverityColor = (severity: string) => {
  const colors = {
    rendah: 'green',
    sedang: 'yellow',
    tinggi: 'orange',
    kritis: 'red'
  };
  return colors[severity] || 'gray';
};
```

## 🚀 Performance Tips

1. **Use Select Specific Fields**
   ```typescript
   .select('id, title, status') // ✅ Good
   .select('*') // ❌ Avoid if not needed
   ```

2. **Use Pagination**
   ```typescript
   .range(0, 9) // Get first 10
   .limit(10)   // Limit results
   ```

3. **Use Indexes** (Already created in schema.sql)
   - Reports: user_id, disaster_type_id, status, created_at
   - Comments: report_id
   - Location: PostGIS index on location_point

4. **Cache Static Data**
   ```typescript
   // Cache disaster types (rarely change)
   const disasterTypes = useMemo(() => fetchDisasterTypes(), []);
   ```

## 📚 Resources

- [Supabase Docs](https://supabase.com/docs)
- [Supabase JS Client](https://supabase.com/docs/reference/javascript)
- [Next.js + Supabase](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
