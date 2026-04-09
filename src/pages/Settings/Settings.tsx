import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useAtom } from "jotai";
import { useCallback } from "react";
import {
  VideoPlayModeA,
  VideoListA,
  UseVideoBackgroundA,
  BreakMessageA,
  CurrentVideoIndexA,
  VideoPlayMode,
} from "@/store/settingsStore";
import { Upload, Trash2, Video, Shuffle, ListOrdered, Repeat, ChevronLeft } from "lucide-react";
import { Link } from "react-router-dom";

const Settings = () => {
  const [videoPlayMode, setVideoPlayMode] = useAtom(VideoPlayModeA);
  const [videoList, setVideoList] = useAtom(VideoListA);
  const [useVideoBackground, setUseVideoBackground] = useAtom(UseVideoBackgroundA);
  const [breakMessage, setBreakMessage] = useAtom(BreakMessageA);
  const [, setCurrentVideoIndex] = useAtom(CurrentVideoIndexA);

  // 处理视频文件导入
  const handleVideoUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newVideos: string[] = [];
    
    Array.from(files).forEach((file) => {
      // 创建 blob URL
      const blobUrl = URL.createObjectURL(file);
      newVideos.push(blobUrl);
    });

    setVideoList([...videoList, ...newVideos]);
    event.target.value = ''; // 重置 input
  }, [videoList, setVideoList]);

  // 删除视频
  const handleDeleteVideo = useCallback((index: number) => {
    const newList = [...videoList];
    // 释放 blob URL
    URL.revokeObjectURL(newList[index]);
    newList.splice(index, 1);
    setVideoList(newList);
    
    // 重置当前索引
    setCurrentVideoIndex(0);
  }, [videoList, setVideoList, setCurrentVideoIndex]);

  // 播放模式选项
  const playModeOptions: { value: VideoPlayMode; label: string; description: string }[] = [
    {
      value: 'loop',
      label: '循环播放',
      description: '当前视频循环播放',
    },
    {
      value: 'sequential',
      label: '顺序播放',
      description: '每次休息播放下一个视频',
    },
    {
      value: 'random',
      label: '随机播放',
      description: '每次随机选择一个视频',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* 顶部导航 */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="sm" asChild className="liquid-glass-button">
            <Link to="/">
              <ChevronLeft className="w-4 h-4 mr-1" />
              返回
            </Link>
          </Button>
          <h1 className="text-2xl font-bold">设置</h1>
        </div>

        {/* 视频设置 - 液态玻璃卡片 */}
        <div className="liquid-glass-wrapper liquid-glass-medium rounded-[2.5rem] p-6">
          <div className="liquid-glass-outer" />
          <div className="liquid-glass-highlight" />
          <div className="liquid-glass-sharp" />
          <div className="liquid-glass-reflect" />
          <div className="relative z-[5] space-y-6">
            {/* 标题 */}
            <div className="flex items-center gap-2 mb-4">
              <Video className="w-5 h-5" />
              <h2 className="text-lg font-semibold">休息视频设置</h2>
            </div>
            <p className="text-sm text-foreground/60 -mt-4">
              设置休息页面显示的视频背景
            </p>

            {/* 启用视频背景开关 */}
            <div className="flex items-center justify-between liquid-glass-compact p-4 rounded-xl">
              <div className="space-y-0.5">
                <Label htmlFor="use-video">启用视频背景</Label>
                <p className="text-sm text-foreground/60">
                  休息时播放视频而非动画背景
                </p>
              </div>
              <Switch
                id="use-video"
                checked={useVideoBackground}
                onCheckedChange={setUseVideoBackground}
              />
            </div>

            <Separator className="bg-foreground/10" />

            {/* 视频导入 */}
            <div className="space-y-4">
              <Label>导入视频</Label>
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  className="w-full liquid-glass-button"
                  onClick={() => document.getElementById('video-upload')?.click()}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  选择视频文件
                </Button>
                <input
                  id="video-upload"
                  type="file"
                  accept="video/*"
                  multiple
                  className="hidden"
                  onChange={handleVideoUpload}
                />
              </div>
              <p className="text-xs text-foreground/50">
                支持 MP4, WebM 等常见视频格式，可同时选择多个文件
              </p>
            </div>

            {/* 视频列表 */}
            {videoList.length > 0 && (
              <div className="space-y-3">
                <Label>已导入视频 ({videoList.length})</Label>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {videoList.map((_video, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 liquid-glass-compact rounded-xl"
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <Video className="w-4 h-4 text-foreground/50 shrink-0" />
                        <span className="text-sm">
                          视频 {index + 1}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteVideo(index)}
                        className="text-destructive hover:text-destructive/80"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {videoList.length === 0 && useVideoBackground && (
              <p className="text-sm text-foreground/60 liquid-glass-compact p-4 rounded-xl text-center">
                请先导入至少一个视频文件
              </p>
            )}

            <Separator className="bg-foreground/10" />

            {/* 播放模式 */}
            <div className="space-y-3">
              <Label>播放模式</Label>
              <RadioGroup
                value={videoPlayMode}
                onValueChange={(value) => setVideoPlayMode(value as VideoPlayMode)}
                className="space-y-2"
              >
                {playModeOptions.map((option) => (
                  <div
                    key={option.value}
                    className="flex items-center space-x-3 p-3 liquid-glass-compact rounded-xl cursor-pointer hover:bg-foreground/5 transition-colors"
                    onClick={() => setVideoPlayMode(option.value)}
                  >
                    <RadioGroupItem value={option.value} id={option.value} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        {option.value === 'loop' && <Repeat className="w-4 h-4" />}
                        {option.value === 'sequential' && <ListOrdered className="w-4 h-4" />}
                        {option.value === 'random' && <Shuffle className="w-4 h-4" />}
                        <Label htmlFor={option.value} className="cursor-pointer font-medium">
                          {option.label}
                        </Label>
                      </div>
                      <p className="text-sm text-foreground/50 ml-6">
                        {option.description}
                      </p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>
          </div>
        </div>

        {/* 休息文案设置 - 液态玻璃卡片 */}
        <div className="liquid-glass-wrapper liquid-glass-medium rounded-[2.5rem] p-6">
          <div className="liquid-glass-outer" />
          <div className="liquid-glass-highlight" />
          <div className="liquid-glass-sharp" />
          <div className="liquid-glass-reflect" />
          <div className="relative z-[5] space-y-4">
            {/* 标题 */}
            <div className="mb-2">
              <h2 className="text-lg font-semibold">休息文案设置</h2>
              <p className="text-sm text-foreground/60">
                自定义休息页面显示的文字内容
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="message-title">标题</Label>
              <Input
                id="message-title"
                value={breakMessage.title}
                onChange={(e) => setBreakMessage({ ...breakMessage, title: e.target.value })}
                placeholder="休息时间"
                className="liquid-glass-compact"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message-subtitle">副标题</Label>
              <Input
                id="message-subtitle"
                value={breakMessage.subtitle}
                onChange={(e) => setBreakMessage({ ...breakMessage, subtitle: e.target.value })}
                placeholder="站起来动一动，让眼睛休息一下"
                className="liquid-glass-compact"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message-tip">底部提示</Label>
              <Textarea
                id="message-tip"
                value={breakMessage.tip}
                onChange={(e) => setBreakMessage({ ...breakMessage, tip: e.target.value })}
                placeholder="建议：起身活动一下，眺望远方"
                rows={2}
                className="liquid-glass-compact resize-none"
              />
            </div>
            <Button
              variant="outline"
              className="w-full liquid-glass-button"
              onClick={() =>
                setBreakMessage({
                  title: '休息时间',
                  subtitle: '站起来动一动，让眼睛休息一下',
                  tip: '建议：起身活动一下，眺望远方',
                })
              }
            >
              恢复默认文案
            </Button>
          </div>
        </div>

        {/* 预览 - 液态玻璃卡片 */}
        <div className="liquid-glass-wrapper liquid-glass-medium rounded-[2.5rem] p-6">
          <div className="liquid-glass-outer" />
          <div className="liquid-glass-highlight" />
          <div className="liquid-glass-sharp" />
          <div className="liquid-glass-reflect" />
          <div className="relative z-[5]">
            <h2 className="text-lg font-semibold mb-1">预览</h2>
            <p className="text-sm text-foreground/60 mb-4">
              查看休息页面的效果
            </p>
            <Button variant="secondary" className="w-full liquid-glass-button" asChild>
              <Link to="/break-overlay" target="_blank">
                打开休息页面预览
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
