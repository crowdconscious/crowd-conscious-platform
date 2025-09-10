
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MessageCircle, Search, Filter, SortDesc, ChevronDown } from 'lucide-react';
import { CommunityPost } from '@/hooks/useCommunityPosts';
import PostCard from './PostCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface PostsListProps {
  posts: CommunityPost[];
  onToggleLike: (postId: string) => void;
  openComments: string | null;
  onToggleComments: (postId: string) => void;
}

const PostsList: React.FC<PostsListProps> = ({
  posts,
  onToggleLike,
  openComments,
  onToggleComments,
}) => {
  const [search, setSearch] = useState('');
  const [type, setType] = useState<'all' | string>('all');
  const [sortBy, setSortBy] = useState<'latest' | 'likes'>('latest');
  const [visibleCount, setVisibleCount] = useState(6);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // Intersection observer to reveal more posts automatically
  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setVisibleCount((c) => c + 6);
        }
      });
    }, { rootMargin: '200px' });

    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMoreRef]);

  const filteredSorted = useMemo(() => {
    let list = posts;

    if (type !== 'all') {
      list = list.filter((p) => p.post_type === type);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((p) => p.content.toLowerCase().includes(q) || p.profiles?.full_name?.toLowerCase().includes(q));
    }

    if (sortBy === 'likes') {
      list = [...list].sort((a, b) => (b.likes_count ?? 0) - (a.likes_count ?? 0));
    } else {
      list = [...list].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }

    return list;
  }, [posts, search, type, sortBy]);

  const visiblePosts = filteredSorted.slice(0, visibleCount);

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="sticky top-0 z-30 bg-gray-900/80 backdrop-blur supports-[backdrop-filter]:bg-gray-900/60 rounded-md border border-gray-800 p-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-medium-contrast" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search posts, people, topics"
              className="pl-9 bg-gray-950/60 border-gray-800 text-gray-200 placeholder:text-medium-contrast"
            />
          </div>

          <div className="flex items-center gap-2">
            {/* Type filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="text-gray-200 border-gray-700">
                  <Filter className="h-4 w-4 mr-2" /> Type <ChevronDown className="h-4 w-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="z-50 bg-gray-900 border border-gray-700">
                <DropdownMenuRadioGroup value={type} onValueChange={(v) => setType(v)}>
                  <DropdownMenuRadioItem value="all">All</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="post">Posts</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="achievement">Achievements</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="event">Events</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="challenge">Challenges</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Sort */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="text-gray-200 border-gray-700">
                  <SortDesc className="h-4 w-4 mr-2" /> Sort <ChevronDown className="h-4 w-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="z-50 bg-gray-900 border border-gray-700">
                <DropdownMenuRadioGroup value={sortBy} onValueChange={(v) => setSortBy(v as 'latest' | 'likes')}>
                  <DropdownMenuRadioItem value="latest">Latest</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="likes">Top Liked</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {filteredSorted.length === 0 ? (
        <div className="text-center py-8 text-gray-300">
          <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No posts match your filters.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {visiblePosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onToggleLike={onToggleLike}
              openComments={openComments}
              onToggleComments={onToggleComments}
            />
          ))}

          {visiblePosts.length < filteredSorted.length && (
            <div className="flex flex-col items-center gap-3">
              <div ref={loadMoreRef} className="h-1 w-full" />
              <Button variant="secondary" onClick={() => setVisibleCount((c) => c + 6)}>
                Load more
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PostsList;
