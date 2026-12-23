const GROUND = 200;
const GRAVITY_FORCE = 0.4;
const JUMP_FORCE = -10;
const CACTUS_VELOCITY = 5;
const CACTUS_GENERATION_PERIOD = 80;

// canvas 설정 - 상태 변수
var canvas = document.getElementById('canvas');
var ctx = canvas.getContext('2d');

canvas.width = window.innerWidth - 100;
canvas.height = window.innerHeight - 100;

// 공룡(플레이어) 객체 선언 - 상태 변수
var dino = {
    x: 10,
    y: GROUND,
    width: 50,
    height: 50,
    velocity: 0,
    isJumping: false,

    jump() {
        if (this.isJumping) return;
        this.isJumping = true;
        this.velocity = JUMP_FORCE;
    },

    update() {
        // 점프 상태 확인
        if (!this.isJumping) return;

        // 속도 갱신
        const gravity = this.velocity <= 0 ? GRAVITY_FORCE : GRAVITY_FORCE * 2;
        this.velocity += gravity;

        // 좌표 갱신
        this.y = Math.min(GROUND, this.y + this.velocity);

        // 착지 판정
        if (this.y >= GROUND) {
            this.velocity = 0;
            this.isJumping = false;
        }
    },

    draw() {
        ctx.fillStyle = 'green';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    },
}

// 선인장 클래스 선언 - 인터페이스
class Cactus {
    constructor() {
        this.x = 500;
        this.y = GROUND;
        this.width = 50;
        this.height = 50;
    }
    draw() {
        ctx.fillStyle = 'red';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}

// 상태 변수 - 데이터 모델
var timer = 0;
var cactusArr = [];
var animation;

// 게임 루프
function resolveFrame() {
    // animation 참조 갱신
    animation = requestAnimationFrame(resolveFrame);

    // timer 갱신
    timer++;

    // canvas 초기화
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // ======================= cactus ======================= //

    if (timer % CACTUS_GENERATION_PERIOD === 0) { // 상태 조회
        // 상태 변경
        var cactus = new Cactus();
        cactusArr.push(cactus);
    }

    // 상태 변경
    cactusArr.forEach((a, i, o) => {
        if (a.x < 0) {
            o.splice(i, 1);
        }
        a.x -= CACTUS_VELOCITY;

        // 커스텀 함수 사용
        isColliding(dino, a);

        // canvas 상태 변경
        a.draw();
    });

    // ======================= dino ======================= //

    // dino 상태 갱신
    dino.update();

    // dino 그리기
    dino.draw();
}

resolveFrame();

// collision check

// 충돌 감지 함수
function isColliding(dino, cactus) {
    var xDiff = cactus.x - (dino.x + dino.width);
    var yDiff = cactus.y - (dino.y + dino.height);

    if (xDiff < 0 && yDiff < 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        cancelAnimationFrame(animation);
    }
}

// 이벤트 리스너 추가 - 사용자 입력 감지
document.addEventListener('keydown', function (e) {
    if (e.code === 'Space') {
        dino.jump();
    }
})

/**
 * ## Jump Action
 * 
 * event 발생
 * event resolver 실행
 * isJumping 상태 변경
 * -------------------
 * game loop
 * isJumping 판정
 * : true > 상승
 * : false > 하락
 * -------------------
 */
