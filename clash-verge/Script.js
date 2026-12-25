const ENABLE = true; // true 开启统一分流，false 使用订阅原始规则
// 统一分流。只从订阅读取节点，其余基础设置由 Clash Verge 管理。 适用于三个订阅。 国内直连，其余默认代理。 未匹配流量走「默认代理」。
function main(config, profileName) {
  if (!ENABLE) return config;
  const proxies = (config.proxies || []).filter(p => !/^(剩余流量|套餐到期)[:：]/.test(p.name));
  if (!proxies.length) throw new Error("订阅没有可用的内联节点");
  const nodes = proxies.map(p => p.name);
  const preferred = nodes.indexOf("JP-VLESS-100M");
  if (preferred > 0) nodes.unshift(nodes.splice(preferred, 1)[0]);

  const mainGroup = "默认代理";
  const auto = "自动优选";
  const groups = [
    {name: mainGroup, type: "select", proxies: nodes.concat(auto)},
    {name: auto, type: "url-test", proxies: nodes, url: "https://www.gstatic.com/generate_204",
     interval: 600, tolerance: 80, lazy: true}
  ];
  const providers = {};
  function provider(name, file, path, behavior) {
    providers[name] = {
      type: "http", behavior: behavior, format: "mrs", interval: 86400,
      path: "./ruleset/" + file + ".mrs",
      url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/" + path + ".mrs"
    };
  }
  provider("私有域名", "private", "geosite/private", "domain");
  provider("国内域名", "cn", "geosite/cn", "domain");
  provider("国内 IP", "cn-ip", "geoip/cn", "ipcidr");

  const rules = ["RULE-SET,私有域名,DIRECT"];
  for (const cidr of ["127.0.0.0/8", "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16",
                      "169.254.0.0/16", "::1/128", "fc00::/7", "fe80::/10"]) {
    rules.push("IP-CIDR," + cidr + ",DIRECT,no-resolve");
  }
  function domains(name, target, list) {
    providers[name] = {
      type: "inline", behavior: "classical",
      payload: list.split(" ").map(domain => "DOMAIN-SUFFIX," + domain)
    };
    rules.push("RULE-SET," + name + "," + target);
  }
  domains("局域网络", "DIRECT", "local localhost lan home.arpa");
  domains("AI 服务", mainGroup, "openai.com chatgpt.com oaistatic.com oaiusercontent.com anthropic.com claude.ai claude.com gemini.google.com aistudio.google.com generativelanguage.googleapis.com");
  domains("GitHub 服务", mainGroup, "github.com github.io githubassets.com githubusercontent.com githubapp.com githubcopilot.com ghcr.io");
  domains("海外媒体", mainGroup, "youtube.com youtu.be ytimg.com googlevideo.com youtubei.googleapis.com netflix.com netflix.net nflxvideo.net nflximg.net nflxso.net nflxext.com");
  domains("Google 服务", mainGroup, "google.com googleapis.com gstatic.com googleusercontent.com googlecloud.com googleapis.cn google.com.hk google.co.jp");
  domains("国内服务", "DIRECT", "espressif.com espressif.cn esp32.com");
  domains("开发工具", mainGroup, "pypi.org pythonhosted.org anaconda.com anaconda.org conda.io docker.com docker.io dockerhub.com nvcr.io");
  domains("Microsoft 服务", "DIRECT", "microsoft.com microsoftonline.com microsoft.net windows.com windows.net windowsupdate.com office.com office.net live.com onedrive.com sharepoint.com visualstudio.com vscode.dev");
  domains("Steam 服务", "DIRECT", "steampowered.com steamstatic.com steamcontent.com steamserver.net steamcdn-a.akamaihd.net");
  rules.push("RULE-SET,国内域名,DIRECT", "RULE-SET,国内 IP,DIRECT", "MATCH," + mainGroup);
  // 未启用客户端 DNS 覆写时，使用统一配置时的 DNS 快照。
  const dns = {
    "enable": true,
    "listen": ":53",
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    "fake-ip-filter-mode": "blacklist",
    "fake-ip-filter": [
      "*.lan",
      "*.local",
      "*.arpa",
      "time.*.com",
      "ntp.*.com",
      "time.*.com",
      "+.market.xiaomi.com",
      "localhost.ptlogin2.qq.com",
      "*.msftncsi.com",
      "www.msftconnecttest.com"
    ],
    "default-nameserver": [
      "system",
      "223.6.6.6",
      "8.8.8.8"
    ],
    "nameserver": [
      "8.8.8.8",
      "https://doh.pub/dns-query",
      "https://dns.alidns.com/dns-query"
    ],
    "proxy-server-nameserver": [
      "https://doh.pub/dns-query",
      "https://dns.alidns.com/dns-query",
      "tls://223.5.5.5"
    ],
    "fallback-filter": {
      "geoip": true,
      "geoip-code": "CN",
      "ipcidr": [
        "240.0.0.0/4",
        "0.0.0.0/32"
      ],
      "domain": [
        "+.google.com",
        "+.facebook.com",
        "+.youtube.com"
      ]
    },
    "use-system-hosts": false
  };
  // 保留客户端管理的端口、控制器、TUN 和节点记忆设置。
  for (const key of ["hosts", "experimental", "udp", "bind-address", "cfw-latency-timeout", "cfw-latency-url", "cfw-conn-break-strategy"]) {
    delete config[key];
  }
  config.dns = dns;
  config.proxies = proxies;
  config["proxy-groups"] = groups;
  config["rule-providers"] = providers;
  config.rules = rules;
  return config;
}
