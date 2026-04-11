import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  BreakMessageA,
  CurrentVideoIndexA,
  UseVideoBackgroundA,
  VideoListA,
  VideoPlayMode,
  VideoPlayModeA,
} from "@/store/settingsStore";
import { useAtom } from "jotai";
import {
  ChevronLeft,
  ListOrdered,
  Repeat,
  Shuffle,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import { useCallback } from "react";
import { Link } from "react-router-dom";

const Settings = () => {
  const [videoPlayMode, setVideoPlayMode] = useAtom(VideoPlayModeA);
  const [videoList, setVideoList] = useAtom(VideoListA);
  const [useVideoBackground, setUseVideoBackground] =
    useAtom(UseVideoBackgroundA);
  const [breakMessage, setBreakMessage] = useAtom(BreakMessageA);
  const [, setCurrentVideoIndex] = useAtom(CurrentVideoIndexA);

  // 处理视频文件导入
  const handleVideoUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (!files) return;

      const newVideos: string[] = [];

      Array.from(files).forEach((file) => {
        const blobUrl = URL.createObjectURL(file);
        newVideos.push(blobUrl);
      });

      setVideoList([...videoList, ...newVideos]);
      event.target.value = "";
    },
    [videoList, setVideoList],
  );

  // 删除视频
  const handleDeleteVideo = useCallback(
    (index: number) => {
      const newList = [...videoList];
      URL.revokeObjectURL(newList[index]);
      newList.splice(index, 1);
      setVideoList(newList);
      setCurrentVideoIndex(0);
    },
    [videoList, setVideoList, setCurrentVideoIndex],
  );

  // 播放模式选项
  const playModeOptions: {
    value: VideoPlayMode;
    label: string;
    description: string;
    icon: React.ReactNode;
  }[] = [
    {
      value: "loop",
      label: "循环播放",
      description: "当前视频循环播放",
      icon: <Repeat className="w-4 h-4" />,
    },
    {
      value: "sequential",
      label: "顺序播放",
      description: "每次休息播放下一个视频",
      icon: <ListOrdered className="w-4 h-4" />,
    },
    {
      value: "random",
      label: "随机播放",
      description: "每次随机选择一个视频",
      icon: <Shuffle className="w-4 h-4" />,
    },
  ];

  return (
    <Card className="w-1/2">
      <CardHeader>
        <CardTitle>设置</CardTitle>
        <CardDescription>设置</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/">
              <ChevronLeft className="w-4 h-4 mr-1" />
              返回
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex">
        {/* 视频设置 */}
        <Card className="flex-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Video className="w-5 h-5" />
              <CardTitle>休息视频设置</CardTitle>
            </div>
            <CardDescription>设置休息页面显示的视频背景</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 启用视频背景开关 */}
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div className="space-y-0.5">
                <Label htmlFor="use-video">启用视频背景</Label>
                <p className="text-sm text-muted-foreground">
                  休息时播放视频而非动画背景
                </p>
              </div>
              <Switch
                id="use-video"
                checked={useVideoBackground}
                onCheckedChange={setUseVideoBackground}
              />
            </div>

            <Separator />

            {/* 视频导入 */}
            <div className="space-y-4">
              <Label>导入视频</Label>
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() =>
                    document.getElementById("video-upload")?.click()
                  }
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
              <p className="text-xs text-muted-foreground">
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
                      className="flex items-center justify-between p-3 rounded-lg border"
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <Video className="w-4 h-4 text-muted-foreground shrink-0" />
                        <span className="text-sm">视频 {index + 1}</span>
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
              <p className="text-sm text-muted-foreground p-4 rounded-lg border text-center">
                请先导入至少一个视频文件
              </p>
            )}

            <Separator />

            {/* 播放模式 */}
            <div className="space-y-3">
              <Label>播放模式</Label>
              <RadioGroup
                value={videoPlayMode}
                onValueChange={(value) =>
                  setVideoPlayMode(value as VideoPlayMode)
                }
                className="space-y-2"
              >
                {playModeOptions.map((option) => (
                  <div
                    key={option.value}
                    className="flex items-center space-x-3 p-3 rounded-lg border cursor-pointer hover:bg-accent transition-colors"
                    onClick={() => setVideoPlayMode(option.value)}
                  >
                    <RadioGroupItem value={option.value} id={option.value} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        {option.icon}
                        <Label
                          htmlFor={option.value}
                          className="cursor-pointer font-medium"
                        >
                          {option.label}
                        </Label>
                      </div>
                      <p className="text-sm text-muted-foreground ml-6">
                        {option.description}
                      </p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>
          </CardContent>
        </Card>

        {/* 休息文案设置 */}
        <Card className="flex-1">
          <CardHeader>
            <CardTitle>休息文案设置</CardTitle>
            <CardDescription>自定义休息页面显示的文字内容</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="message-title">标题</Label>
              <Input
                id="message-title"
                value={breakMessage.title}
                onChange={(e) =>
                  setBreakMessage({ ...breakMessage, title: e.target.value })
                }
                placeholder="休息时间"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message-subtitle">副标题</Label>
              <Input
                id="message-subtitle"
                value={breakMessage.subtitle}
                onChange={(e) =>
                  setBreakMessage({
                    ...breakMessage,
                    subtitle: e.target.value,
                  })
                }
                placeholder="站起来动一动，让眼睛休息一下"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message-tip">底部提示</Label>
              <Textarea
                id="message-tip"
                value={breakMessage.tip}
                onChange={(e) =>
                  setBreakMessage({ ...breakMessage, tip: e.target.value })
                }
                placeholder="建议：起身活动一下，眺望远方"
                rows={2}
                className="resize-none"
              />
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={() =>
                setBreakMessage({
                  title: "休息时间",
                  subtitle: "站起来动一动，让眼睛休息一下",
                  tip: "建议：起身活动一下，眺望远方",
                })
              }
            >
              恢复默认文案
            </Button>
          </CardContent>
        </Card>
      </CardContent>
      <CardFooter>
        <Card className="flex-1">
          <CardHeader>
            <CardTitle>预览</CardTitle>
            <CardDescription>查看休息页面的效果</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="secondary" className="w-full" asChild>
              <Link to="/break-overlay" target="_blank">
                打开休息页面预览
              </Link>
            </Button>
          </CardContent>
        </Card>
      </CardFooter>
    </Card>
  );
};

export default Settings;
